using System;

string line = Console.ReadLine();
string[] parts = line.Split(' ');
string name = parts[0];
int count = int.Parse(parts[1]);
int price = int.Parse(parts[2]);
Console.WriteLine($"{name}: {count + price}");
