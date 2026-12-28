using System;

int rows = Math.Abs(int.Parse(Console.ReadLine()));
for (int row = 1; row <= rows; row++) {
    for (int star = 1; star <= row; star++) {
        Console.Write("*");
    }
    Console.WriteLine();
}
