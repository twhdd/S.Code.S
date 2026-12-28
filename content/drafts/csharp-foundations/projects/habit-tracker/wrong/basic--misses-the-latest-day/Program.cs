using System;
using System.Collections.Generic;

var habits = new Dictionary<string, Habit>();
string line = Console.ReadLine();
while (line != null) {
    string[] parts = line.Split(' ');
    string command = parts[0];
    string name = parts[1];
    if (command == "add") {
        if (!habits.ContainsKey(name)) {
            habits[name] = new Habit();
        }
    } else if (!habits.ContainsKey(name)) {
        Console.WriteLine($"Unknown habit: {name}");
    } else if (command == "done") {
        habits[name].Mark(int.Parse(parts[2]));
    } else {
        Console.WriteLine($"Streak {name}: {habits[name].Streak()}");
    }
    line = Console.ReadLine();
}

class Habit
{
    private readonly HashSet<int> days = new HashSet<int>();

    public void Mark(int day)
    {
        days.Add(day);
    }

    public int Streak()
    {
        int latest = 0;
        foreach (int day in days) {
            if (day > latest) {
                latest = day;
            }
        }
        int streak = 0;
        int check = latest - 1;
        while (check > 0 && days.Contains(check)) {
            streak++;
            check--;
        }
        return streak;
    }
}
