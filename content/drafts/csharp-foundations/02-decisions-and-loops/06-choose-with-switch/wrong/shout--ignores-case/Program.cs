using System;

string command = Console.ReadLine().ToLowerInvariant();
string message = command switch {
    "add" => "Adding a habit",
    "done" => "Marking today as done",
    "list" => "Listing habits",
    _ => "Unknown command"
};
Console.WriteLine(message);
