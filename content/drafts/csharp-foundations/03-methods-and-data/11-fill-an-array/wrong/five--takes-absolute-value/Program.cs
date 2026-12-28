using System;

int count = int.Parse(Console.ReadLine());
string[] parts = Console.ReadLine().Split(' ');
int[] numbers = new int[count];
for (int i = 0; i < count; i++) {
    numbers[i] = Math.Abs(int.Parse(parts[i]));
}
for (int i = count - 1; i >= 0; i--) {
    Console.Write(numbers[i]);
    if (i > 0) {
        Console.Write(" ");
    }
}
Console.WriteLine();
