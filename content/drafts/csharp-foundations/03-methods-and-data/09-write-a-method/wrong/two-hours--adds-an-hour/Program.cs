using System;

int input = int.Parse(Console.ReadLine());
Console.WriteLine($"Fee: {Fee(input)}");

int Fee(int minutes)
{
    int hours = minutes / 60 + 1;
    return hours * 2;
}
