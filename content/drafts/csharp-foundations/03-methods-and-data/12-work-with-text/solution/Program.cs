using System;

string code = Console.ReadLine().Trim().ToUpperInvariant();
Console.WriteLine($"Code: {code}");
Console.WriteLine($"Length: {code.Length}");
bool startsWithAb = code.Length >= 2 && code.Substring(0, 2) == "AB";
Console.WriteLine($"Starts with AB: {startsWithAb}");
