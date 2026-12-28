using System;

string[] parts = Console.ReadLine().Split(' ');
int a = int.Parse(parts[0]);
int b = int.Parse(parts[1]);
Console.WriteLine($"Larger: {Larger(a, b)}");
Console.WriteLine($"Gap: {Gap(a, b)}");

int Larger(int first, int second)
{
    if (first > second) {
        return first;
    }
    return second;
}

int Gap(int first, int second)
{
    if (first > second) {
        return first - second + 1;
    }
    return second - first + 1;
}
