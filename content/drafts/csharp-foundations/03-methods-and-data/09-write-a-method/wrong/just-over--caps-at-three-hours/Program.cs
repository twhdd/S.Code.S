using System;

int input = int.Parse(Console.ReadLine());
Console.WriteLine($"Fee: {Fee(input)}");

int Fee(int minutes)
{
    int startedHours = Math.Min((minutes + 59) / 60, 3);
    return startedHours * 2;
}
