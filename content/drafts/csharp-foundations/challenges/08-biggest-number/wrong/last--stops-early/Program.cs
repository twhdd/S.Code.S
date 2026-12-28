using System;

string[] parts = Console.ReadLine().Split(' ');
int biggest = int.Parse(parts[0]);
for (int i = 1; i < parts.Length - 1; i++) {
    int value = int.Parse(parts[i]);
    if (value > biggest) {
        biggest = value;
    }
}
Console.WriteLine(biggest);
