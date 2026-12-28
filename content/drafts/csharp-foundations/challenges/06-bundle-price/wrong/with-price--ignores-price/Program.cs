using System;

int Price(int count, int each = 3)
{
    return count * each;
}

string[] parts = Console.ReadLine().Split(' ');
int count = int.Parse(parts[0]);
Console.WriteLine(Price(count));
