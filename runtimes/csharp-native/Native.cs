// What the launcher starts in the sandbox (launcher/dotnet.mjs):
//   dotnet host.dll compile Program.cs program.dll
//   dotnet host.dll run program.dll
using System;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Text;
using Microsoft.CodeAnalysis;
using SCodeS;

// The launcher reads and writes UTF-8; the console's own encoding would be the PC's old code page.
var utf8 = new UTF8Encoding(false);
var output = new StreamWriter(Console.OpenStandardOutput(), utf8) { AutoFlush = true };
var error = new StreamWriter(Console.OpenStandardError(), utf8) { AutoFlush = true };
void Write(string stream, string text) => (stream == "stderr" ? error : output).Write(text);
// For what .NET prints itself, such as an exception on a learner's own thread.
Console.SetOut(output);
Console.SetError(error);

if (args is ["compile", var source, var target])
{
    var references = Directory.GetFiles(Path.Combine(AppContext.BaseDirectory, "ref"), "*.dll")
        .Select(file => (MetadataReference)MetadataReference.CreateFromFile(file)).ToList();
    var (program, _) = new Host(references).Compile(File.ReadAllText(source), Write);
    if (program is null) return 1;
    File.WriteAllBytes(target, program);
    return 0;
}

if (args is ["run", var built])
{
    var stdin = new StreamReader(Console.OpenStandardInput(), utf8).ReadToEnd();
    return Runner.Run(Assembly.Load(File.ReadAllBytes(built)), stdin, Write).Status == "ok" ? 0 : 1;
}

Write("stderr", "Usage: compile <source> <program> | run <program>\n");
return 2;
