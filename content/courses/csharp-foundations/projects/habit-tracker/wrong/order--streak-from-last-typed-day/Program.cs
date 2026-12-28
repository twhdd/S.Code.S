using System;
using System.Collections.Generic;

var habits = new Dictionary<string, HashSet<int>>();
var lastTyped = new Dictionary<string, int>();
string line = Console.ReadLine();
while (line != null) {
    string[] parts = line.Split(' ');
    string command = parts[0];
    string name = parts[1];
    if (command == "add") {
        if (!habits.ContainsKey(name)) {
            habits[name] = new HashSet<int>();
        }
    } else if (!habits.ContainsKey(name)) {
        Console.WriteLine($"Unknown habit: {name}");
    } else if (command == "done") {
        int day = int.Parse(parts[2]);
        habits[name].Add(day);
        lastTyped[name] = day;
    } else {
        Console.WriteLine($"Streak {name}: {Streak(habits[name], lastTyped[name])}");
    }
    line = Console.ReadLine();
}

int Streak(HashSet<int> days, int start)
{
    int streak = 0;
    int check = start;
    while (check > 0 && days.Contains(check)) {
        streak++;
        check--;
    }
    return streak;
}
