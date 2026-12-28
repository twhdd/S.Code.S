using System;
using System.IO;

int count = int.Parse(Console.ReadLine());
string[] notes = new string[count];
for (int i = 0; i < count; i++) {
    notes[i] = Console.ReadLine().Split(' ')[0];
}
File.WriteAllLines("notes.txt", notes);

string[] saved = File.ReadAllLines("notes.txt");
for (int i = 0; i < saved.Length; i++) {
    Console.WriteLine($"{i + 1}: {saved[i]}");
}
