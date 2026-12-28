using System;

int limit = Math.Abs(int.Parse(Console.ReadLine()));
for (int number = 3; number <= limit; number += 3) {
    Console.WriteLine(number);
}
