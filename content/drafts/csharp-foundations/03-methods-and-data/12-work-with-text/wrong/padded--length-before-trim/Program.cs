using System;

string line = Console.ReadLine();
string code = line.Trim().ToUpperInvariant();
Console.WriteLine($"Code: {code}");
Console.WriteLine($"Length: {line.Length}");
bool startsWithAb = code.Length >= 2 && code.Substring(0, 2) == "AB";
Console.WriteLine($"Starts with AB: {startsWithAb}");
