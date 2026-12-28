using System;

string[] parts = Console.ReadLine().Split(' ');
int biggest = int.Parse(parts[1]);
for (int i = 1; i < parts.Length; i++) {
    int value = int.Parse(parts[i]);
    if (value > biggest) {
        biggest = value;
    }
}
Console.WriteLine(biggest);
