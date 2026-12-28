using System;

int count = int.Parse(Console.ReadLine());
string[] parts = Console.ReadLine().Split(' ');
int[] numbers = new int[count];
for (int i = 0; i < count; i++) {
    numbers[i] = int.Parse(parts[i]);
}
for (int i = 0; i < count; i++) {
    Console.Write(numbers[i]);
    if (i < count - 1) {
        Console.Write(" ");
    }
}
Console.WriteLine();
