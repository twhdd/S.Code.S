using System;
using System.Collections.Generic;

string[] parts = Console.ReadLine().Split(' ');
var evens = new List<int>();
foreach (string part in parts) {
    int number = int.Parse(part);
    if (number % 2 == 0) {
        evens.Add(number);
    }
}
if (evens.Count == 0) {
    return;
}
Console.WriteLine($"Evens: {evens.Count}");
foreach (int even in evens) {
    Console.WriteLine(even);
}
