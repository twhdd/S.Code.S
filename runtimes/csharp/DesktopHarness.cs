// Tests only (src/runner/csharpHost.test.ts): runs Host on desktop .NET. Reads a JSON list of
// {source, stdin} from standard input and prints a JSON list of results.
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.Json;
using Microsoft.CodeAnalysis;
using SCodeS;

var json = new JsonSerializerOptions(JsonSerializerDefaults.Web);
var jobs = JsonSerializer.Deserialize<List<Request>>(Console.In.ReadToEnd(), json)!;

var platform = (string)AppContext.GetData("TRUSTED_PLATFORM_ASSEMBLIES")!;
var references = platform.Split(Path.PathSeparator).Select(path => (MetadataReference)MetadataReference.CreateFromFile(path)).ToList();
var host = new Host(references);

var results = jobs.Select(job =>
{
    var streams = new Dictionary<string, StringBuilder> { ["stdout"] = new(), ["stderr"] = new() };
    CultureInfo.CurrentCulture = new CultureInfo(job.Culture ?? "en-US");
    var started = false;
    var outcome = host.Execute(job.Source, job.Stdin ?? "", (stream, text) => streams[stream].Append(text), () => started = true);
    return new { outcome.Status, outcome.Diagnostics, Started = started, Stdout = streams["stdout"].ToString(), Stderr = streams["stderr"].ToString() };
}).ToList();

Console.Write(JsonSerializer.Serialize(results, json));

internal sealed record Request(string Source, string? Stdin, string? Culture);
