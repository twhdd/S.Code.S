using System;

string[] parts = Console.ReadLine().Split(' ');
string word = parts[0].ToLowerInvariant();
string letter = parts[1].ToLowerInvariant();
int count = word.Length - word.Replace(letter, "").Length;
Console.WriteLine(count);
