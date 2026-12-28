using System;

string text = Console.ReadLine();
try
{
    int number = int.Parse(text);
    Console.WriteLine($"Double: {number * 2}");
}
catch (FormatException error)
{
    Console.WriteLine(error.Message);
}
