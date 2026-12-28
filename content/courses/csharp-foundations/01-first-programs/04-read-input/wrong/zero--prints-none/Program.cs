using System;

string line = Console.ReadLine();
string[] parts = line.Split(' ');
string name = parts[0];
int count = int.Parse(parts[1]);
int price = int.Parse(parts[2]);
if (count == 0) {
    Console.WriteLine($"{name}: none");
} else {
    Console.WriteLine($"{name}: {count * price}");
}
