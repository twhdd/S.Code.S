using System;

string[] parts = Console.ReadLine().Split(' ');
Console.WriteLine($"{parts[0]} costs {int.Parse(parts[1]) + 1}");
