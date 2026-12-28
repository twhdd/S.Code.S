using System;

string code = Console.ReadLine().Trim().ToUpperInvariant();
Console.WriteLine($"Code: {code}");
Console.WriteLine($"Length: {code.Length}");
Console.WriteLine($"Starts with AB: {code.Contains("AB")}");
