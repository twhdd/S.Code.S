// The part of the C# runner that compiles a learner's program in memory and runs it. The browser
// build calls it from a worker, ../csharp-native from the launcher, and DesktopHarness.cs from the tests.
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Text;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;

namespace SCodeS;

public sealed record Problem(int Line, int Column, string Severity, string Message);

public sealed record Outcome(string Status, IReadOnlyList<Problem> Diagnostics);

public sealed class Host(IReadOnlyList<MetadataReference> references)
{
    private static readonly CSharpParseOptions Parsing = new(LanguageVersion.CSharp12);
    private static readonly CSharpCompilationOptions Building =
        new(OutputKind.ConsoleApplication, nullableContextOptions: NullableContextOptions.Enable, concurrentBuild: false);

    private string? lastSource;
    private byte[]? lastProgram;

    /// <param name="write">Called with "stdout" or "stderr" as the program prints.</param>
    /// <param name="started">Called once compiling is over, just before the program runs.</param>
    public Outcome Execute(string source, string stdin, Action<string, string> write, Action started)
    {
        if (source != lastSource)
        {
            var (program, problems) = Compile(source, write);
            if (program is null) return new("compile-error", problems);
            (lastSource, lastProgram) = (source, program);
        }
        started();
        // Loaded anew each time, so static fields start afresh.
        return Runner.Run(Assembly.Load(lastProgram!), stdin, write);
    }

    /// <returns>The program, or null with the problems, which are also written to "stderr".</returns>
    public (byte[]? Program, IReadOnlyList<Problem> Diagnostics) Compile(string source, Action<string, string> write)
    {
        var compilation = CSharpCompilation.Create(
            "learner", [CSharpSyntaxTree.ParseText(source, Parsing)], references, Building);
        using var image = new MemoryStream();
        var built = compilation.Emit(image);
        if (built.Success) return (image.ToArray(), []);
        var problems = built.Diagnostics.Where(item => item.Severity == DiagnosticSeverity.Error).Select(Describe).ToList();
        foreach (var item in problems) write("stderr", $"Program.cs({item.Line},{item.Column}): error {item.Message}\n");
        return (null, problems);
    }

    private static Problem Describe(Diagnostic item)
    {
        var at = item.Location.GetLineSpan().StartLinePosition;
        // Real C#'s wording for this one speaks of a Main method, which no beginner lesson has shown.
        var message = item.Id == "CS5001" ? "There is nothing to run yet. Add a statement." : item.GetMessage();
        return new(at.Line + 1, at.Character + 1, "error", $"{item.Id}: {message}");
    }

}

/// <summary>Runs a compiled program. Apart from Host, so that running one never loads the compiler.</summary>
public static class Runner
{
    public static Outcome Run(Assembly program, string stdin, Action<string, string> write)
    {
        // Console.In is never read: asking for it throws in a browser.
        var (output, error) = (Console.Out, Console.Error);
        var folder = Directory.GetCurrentDirectory();
        var scratch = Directory.CreateTempSubdirectory("run");
        Directory.SetCurrentDirectory(scratch.FullName);
        Console.SetIn(new StringReader(stdin));
        Console.SetOut(new Forward("stdout", write));
        Console.SetError(new Forward("stderr", write));
        Environment.ExitCode = 0;
        // Otherwise a learner's language settings would change how a number prints, and fail the check.
        var culture = CultureInfo.CurrentCulture;
        CultureInfo.CurrentCulture = CultureInfo.InvariantCulture;
        try
        {
            var main = program.EntryPoint!;
            var arguments = main.GetParameters().Length == 0 ? null : new object[] { Array.Empty<string>() };
            var returned = main.Invoke(null, arguments);
            var code = returned is int number ? number : Environment.ExitCode;
            if (code == 0) return new("ok", []);
            write("stderr", $"The program ended with code {code}.\n");
        }
        catch (TargetInvocationException thrown)
        {
            var cause = thrown.InnerException!;
            write("stderr", $"Unhandled exception. {cause.GetType().FullName}: {cause.Message}\n");
        }
        finally
        {
            Console.SetIn(TextReader.Null);
            Directory.SetCurrentDirectory(folder);
            scratch.Delete(recursive: true);
            Console.SetOut(output);
            Console.SetError(error);
            Environment.ExitCode = 0;
            CultureInfo.CurrentCulture = culture;
        }
        return new("error", []);
    }

    /// <summary>Passes each write straight on, so output is not lost if the program is stopped.</summary>
    private sealed class Forward : TextWriter
    {
        private readonly string stream;
        private readonly Action<string, string> write;

        public Forward(string stream, Action<string, string> write)
        {
            (this.stream, this.write) = (stream, write);
            // Every WriteLine overload ends its line with this.
            NewLine = "\n";
        }

        public override Encoding Encoding => Encoding.UTF8;
        public override void Write(char value) => write(stream, value.ToString());
        public override void Write(string? value)
        {
            if (!string.IsNullOrEmpty(value)) write(stream, value);
        }
        public override void Write(char[] buffer, int index, int count) => Write(new string(buffer, index, count));
        public override void WriteLine(string? value) => Write(value + "\n");
    }
}
