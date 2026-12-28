using System;
using System.Linq;

int[] numbers = Console.ReadLine().Split(' ').Select(int.Parse).ToArray();
Console.WriteLine($"Big: {numbers.Where(n => n >= 10).Count()}");
Console.WriteLine($"Sorted: {string.Join(" ", numbers.OrderBy(n => n))}");
int oddSquares = numbers.Where(n => n % 2 != 0).Select(n => n * n).Sum();
Console.WriteLine($"Odd squares: {oddSquares}");
