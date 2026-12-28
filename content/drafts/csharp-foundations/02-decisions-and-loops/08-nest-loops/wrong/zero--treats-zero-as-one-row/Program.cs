using System;

int given = int.Parse(Console.ReadLine());
int rows = given == 0 ? 1 : given;
for (int row = 1; row <= rows; row++) {
    for (int star = 1; star <= row; star++) {
        Console.Write("*");
    }
    Console.WriteLine();
}
