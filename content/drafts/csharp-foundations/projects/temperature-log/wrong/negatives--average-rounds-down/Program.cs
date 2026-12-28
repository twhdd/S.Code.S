using System;

int count = int.Parse(Console.ReadLine());
string[] parts = Console.ReadLine().Split(' ');
int[] readings = new int[count];
for (int i = 0; i < count; i++) {
    readings[i] = int.Parse(parts[i]);
}

int lowest = readings[0];
int highest = readings[0];
int sum = 0;
int warm = 0;
foreach (int reading in readings) {
    sum += reading;
    if (reading < lowest) {
        lowest = reading;
    }
    if (reading > highest) {
        highest = reading;
    }
    if (reading >= 20) {
        warm++;
    }
}

Console.WriteLine($"Lowest: {lowest}");
Console.WriteLine($"Highest: {highest}");
Console.WriteLine($"Average: {(int)Math.Floor((double)sum / count)}");
Console.WriteLine($"Warm days: {warm}");
