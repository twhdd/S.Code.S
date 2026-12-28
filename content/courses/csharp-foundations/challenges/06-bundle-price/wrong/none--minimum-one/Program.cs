using System;

int Price(int count, int each = 3)
{
    return Math.Max(count, 1) * each;
}

string[] parts = Console.ReadLine().Split(' ');
int count = int.Parse(parts[0]);
if (parts.Length > 1) {
    Console.WriteLine(Price(count, int.Parse(parts[1])));
} else {
    Console.WriteLine(Price(count));
}
