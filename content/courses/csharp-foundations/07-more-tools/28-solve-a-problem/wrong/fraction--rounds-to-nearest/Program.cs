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
int bestIndex = 0;
for (int i = 0; i < count; i++) {
    total += scores[i];
    if (scores[i] >= 50) {
        passed++;
    }
    if (i == 0 || scores[i] > scores[bestIndex]) {
        bestIndex = i;
    }
}
Console.WriteLine($"Top: {names[bestIndex]}");
Console.WriteLine($"Average: {Math.Round((double)total / count)}");
Console.WriteLine($"Passed: {passed}");
