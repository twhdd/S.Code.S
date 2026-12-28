using System;

int goal = int.Parse(Console.ReadLine());
int total = 0;
int additions = 0;
while (total <= goal) {
    total += 3;
    additions++;
}
Console.WriteLine(additions);
