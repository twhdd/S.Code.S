using System;
using System.Collections.Generic;

var habits = new Dictionary<string, List<int>>();
string line = Console.ReadLine();
while (line != null) {
    string[] parts = line.Split(' ');
    string command = parts[0];
    string name = parts[1];
    if (command == "add") {
        if (!habits.ContainsKey(name)) {
            habits[name] = new List<int>();
        }
    } else if (!habits.ContainsKey(name)) {
        Console.WriteLine($"Unknown habit: {name}");
    } else if (command == "done") {
        habits[name].Add(int.Parse(parts[2]));
    } else {
        Console.WriteLine($"Streak {name}: {Streak(habits[name])}");
    }
    line = Console.ReadLine();
}

int Streak(List<int> days)
{
    int latest = 0;
    foreach (int day in days) {
        if (day > latest) {
            latest = day;
        }
    }
    int streak = 0;
    int check = latest;
    while (check > 0 && days.Contains(check)) {
        foreach (int day in days) {
            if (day == check) {
                streak++;
            }
        }
        check--;
    }
    return streak;
}
