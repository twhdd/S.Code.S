import { createCSharp, type CSharpHost } from "../adapters/csharp";
import { serve } from "./serve";

declare const BASE: string;

/** runtimes/csharp/Browser.cs */
type Browser = {
  AddReference(image: Uint8Array): void;
  Execute(source: string, stdin: string, write: (stream: string, text: string) => void, started: () => void): string;
};

type Dotnet = {
  withConfig(config: object): Dotnet;
  create(): Promise<{ getAssemblyExports(name: string): Promise<{ SCodeS: { Browser: Browser } }> }>;
};

serve(async () => {
  const url = `${BASE}csharp/_framework/dotnet.js`;
  const { dotnet }: { dotnet: Dotnet } = await import(url);
  // No language data: a learner's program prints numbers the same way everywhere.
  const runtime = await dotnet.withConfig({ globalizationMode: "invariant" }).create();
  const { Browser } = (await runtime.getAssemblyExports("host.dll")).SCodeS;

  const fetchFile = async (name: string) => {
    const response = await fetch(`${BASE}csharp/ref/${name}`);
    if (!response.ok) throw new Error(`Could not load ${name}.`);
    return response;
  };
  const names: string[] = await (await fetchFile("index.json")).json();
  const images = await Promise.all(names.map(async (name) => new Uint8Array(await (await fetchFile(name)).arrayBuffer())));
  for (const image of images) Browser.AddReference(image);

  const host: CSharpHost = async (source, stdin, write, started) =>
    JSON.parse(Browser.Execute(source, stdin, (stream, text) => write(stream === "stderr" ? "stderr" : "stdout", text), started));
  // The compiler's first run is slow, so it counts as loading and not against the time to compile.
  await host('System.Console.Write("");', "", () => {}, () => {});
  return createCSharp(host);
});
