using System;
using System.Collections.Generic;

int count = int.Parse(Console.ReadLine());
var names = new List<string>();
var scores = new List<int>();
for (int i = 0; i < count; i++) {
    string[] parts = Console.ReadLine().Split(' ');
    names.Add(parts[0]);
    scores.Add(int.Parse(parts[1]));
}

int total = 0;
int passed = 0;
int best = 50;
string top = "";
for (int i = 0; i < count; i++) {
    total += scores[i];
    if (scores[i] >= 50) {
        passed++;
    }
    if (scores[i] > best) {
        best = scores[i];
        top = names[i];
    }
}
Console.WriteLine($"Top: {top}");
Console.WriteLine($"Average: {total / count}");
Console.WriteLine($"Passed: {passed}");
