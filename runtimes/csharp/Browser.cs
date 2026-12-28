// What the worker (src/runner/workers/csharp.ts) calls. Host.cs does the work.
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices.JavaScript;
using System.Text.Json;
using Microsoft.CodeAnalysis;

namespace SCodeS;

public static partial class Browser
{
    private static readonly List<MetadataReference> References = [];
    private static Host? host;

    public static void Main() { }

    /// <summary>One of .NET's reference assemblies, which learner code compiles against.</summary>
    [JSExport]
    public static void AddReference(byte[] image) => References.Add(MetadataReference.CreateFromImage(image));

    /// <returns>The outcome as JSON.</returns>
    [JSExport]
    public static string Execute(
        string source,
        string stdin,
        [JSMarshalAs<JSType.Function<JSType.String, JSType.String>>] Action<string, string> write,
        [JSMarshalAs<JSType.Function>] Action started)
    {
        host ??= new Host(References);
        return JsonSerializer.Serialize(host.Execute(source, stdin, write, started), JsonSerializerOptions.Web);
    }
}
