// A small program that tries things the sandbox should allow or refuse. Used by the tests only.
using System;
using System.Collections;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Net.Sockets;
using System.Text;
using System.Threading;

internal static class Probe
{
    private static int Main(string[] args)
    {
        Console.OutputEncoding = new UTF8Encoding(false);
        try
        {
            switch (args[0])
            {
                case "echo":
                    Console.OpenStandardInput().CopyTo(Console.OpenStandardOutput());
                    break;
                case "args":
                    for (int i = 1; i < args.Length; i++) Console.Out.Write(args[i] + "\n");
                    break;
                case "env":
                    foreach (DictionaryEntry entry in Environment.GetEnvironmentVariables())
                        Console.Out.Write(entry.Key + "=" + entry.Value + "\n");
                    break;
                case "read":
                    Console.Out.Write(File.ReadAllText(args[1]));
                    break;
                case "write":
                    File.WriteAllText(args[1], "written");
                    break;
                case "connect":
                    using (var client = new TcpClient())
                    {
                        if (!client.ConnectAsync(args[1], int.Parse(args[2])).Wait(3000))
                            throw new TimeoutException("no connection");
                    }
                    break;
                case "sleep":
                    Thread.Sleep(int.Parse(args[1]));
                    break;
                case "spawn":
                    var start = new ProcessStartInfo(Process.GetCurrentProcess().MainModule.FileName, "sleep 60000");
                    start.UseShellExecute = false;
                    Console.Out.Write(Process.Start(start).Id + "\n");
                    Console.Out.Flush();
                    Thread.Sleep(60000);
                    break;
                case "alloc":
                    var blocks = new List<byte[]>();
                    for (int i = 0; i < int.Parse(args[1]); i++)
                    {
                        var block = new byte[1024 * 1024];
                        for (int at = 0; at < block.Length; at += 4096) block[at] = 1;
                        blocks.Add(block);
                    }
                    GC.KeepAlive(blocks);
                    break;
                default:
                    throw new ArgumentException("unknown command");
            }
            return 0;
        }
        catch (Exception error)
        {
            Console.Error.WriteLine(error.GetBaseException().Message);
            return 1;
        }
    }
}
