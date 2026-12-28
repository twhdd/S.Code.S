using System;

string[] parts = Console.ReadLine().Split(' ');
int biggest = int.Parse(parts[0]);
for (int i = 1; i < parts.Length; i++) {
    int value = int.Parse(parts[i]);
    if (value > biggest) {
        biggest = value;
    }
}
Console.WriteLine(int.Parse(parts[parts.Length - 1]));
