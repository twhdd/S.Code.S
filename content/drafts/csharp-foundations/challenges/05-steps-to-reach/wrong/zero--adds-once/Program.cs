using System;

int goal = int.Parse(Console.ReadLine());
int total = 0;
int additions = 0;
do {
    total += 3;
    additions++;
} while (total < goal);
Console.WriteLine(additions);
