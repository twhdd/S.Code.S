using System;

string text = Console.ReadLine();
try
{
    int number = text.Length == 0 ? 0 : int.Parse(text);
    Console.WriteLine($"Double: {number * 2}");
}
catch (FormatException)
{
    Console.WriteLine("Not a number");
}
