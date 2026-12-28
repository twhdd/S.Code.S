using System;

string text = Console.ReadLine();
try
{
    int number = int.Parse(text);
    if (number < 0)
    {
        Console.WriteLine("Not a number");
        return;
    }
    Console.WriteLine($"Double: {number * 2}");
}
catch (FormatException)
{
    Console.WriteLine("Not a number");
}
