using System;

string[] parts = Console.ReadLine().Split(' ');
string word = parts[0];
string letter = parts[1];
int count = word.Length - word.Replace(letter, "").Length;
Console.WriteLine(count == 0 ? 1 : count);
