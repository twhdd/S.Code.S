using System;

int input = int.Parse(Console.ReadLine());
Console.WriteLine($"Fee: {Fee(input)}");

int Fee(int minutes)
{
    int startedHours = (minutes + 59) / 60;
    return startedHours * 2;
}
