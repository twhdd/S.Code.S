using System;

string command = Console.ReadLine();
string message = command switch {
    "add" => "Adding a habit",
    "done" => "Marking today as done",
    _ => "Unknown command"
};
Console.WriteLine(message);
