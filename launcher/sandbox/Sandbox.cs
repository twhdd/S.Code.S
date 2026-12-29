// Runs one program in a Windows AppContainer and writes what happened to a report file.
// scs-sandbox.exe --report <file> --work <dir> [--read <dir>]... [--path <dir>]... --timeout-ms <n>
//   --memory-mb <n> --processes <n> -- <program> [args...]
// scs-sandbox.exe --granted <dir>...   prints 1 or 0 for each folder: does it hold our permission
// scs-sandbox.exe --revoke <dir>...    removes that permission; neither of these starts a program
using System;
using System.Collections.Generic;
using System.IO;

internal sealed class Options
{
    public string Work;
    public readonly List<string> Read = new List<string>();
    /** Folders put after System32 on PATH, for a compiler's own DLLs. The program may not write them. */
    public readonly List<string> Tools = new List<string>();
    public int TimeoutMs;
    public int MemoryMb;
    public int Processes;
    public string[] Command;

    public static Options Parse(string[] args)
    {
        var options = new Options();
        int i = 0;
        for (; i + 1 < args.Length && args[i] != "--"; i += 2)
        {
            string value = args[i + 1];
            switch (args[i])
            {
                case "--report": break;
                case "--work": options.Work = value; break;
                case "--read": options.Read.Add(value); break;
                case "--path": options.Tools.Add(value); break;
                case "--timeout-ms": options.TimeoutMs = Positive(value); break;
                case "--memory-mb": options.MemoryMb = Positive(value); break;
                case "--processes": options.Processes = Positive(value); break;
                default: throw new ArgumentException("unknown option " + args[i]);
            }
        }
        if (i >= args.Length || args[i] != "--" || i + 1 >= args.Length) throw new ArgumentException("no program");
        options.Command = new string[args.Length - i - 1];
        Array.Copy(args, i + 1, options.Command, 0, options.Command.Length);
        if (options.Work == null || options.TimeoutMs == 0 || options.MemoryMb == 0 || options.Processes == 0)
            throw new ArgumentException("missing option");
        return options;
    }

    private static int Positive(string value)
    {
        int number = int.Parse(value);
        if (number <= 0) throw new ArgumentException("not a positive number: " + value);
        return number;
    }
}

internal static class Sandbox
{
    private static int Main(string[] args)
    {
        if (args.Length > 1 && (args[0] == "--granted" || args[0] == "--revoke"))
        {
            var folders = new List<string>(args);
            folders.RemoveAt(0);
            try
            {
                Console.Out.Write(Container.Permissions(folders, args[0] == "--revoke"));
                return 0;
            }
            catch (Exception error)
            {
                Console.Error.WriteLine("error " + error.Message);
                return 2;
            }
        }
        // --report comes first, so that a bad later argument can still be reported.
        if (args.Length < 2 || args[0] != "--report")
        {
            Console.Error.WriteLine("error --report <file> must come first");
            return 2;
        }
        // Created new and held open before anything runs: an existing file or link is never
        // written through, and nothing can replace the report while the program runs.
        try
        {
            using (var report = new StreamWriter(new FileStream(args[1], FileMode.CreateNew, FileAccess.Write, FileShare.None)))
            {
                try
                {
                    report.Write(Container.Run(Options.Parse(args)));
                    return 0;
                }
                catch (Exception error)
                {
                    report.Write("error " + error.Message.Replace('\r', ' ').Replace('\n', ' '));
                    return 2;
                }
            }
        }
        catch (IOException error)
        {
            Console.Error.WriteLine("error " + error.Message);
            return 2;
        }
        catch (UnauthorizedAccessException error)
        {
            Console.Error.WriteLine("error " + error.Message);
            return 2;
        }
    }
}
