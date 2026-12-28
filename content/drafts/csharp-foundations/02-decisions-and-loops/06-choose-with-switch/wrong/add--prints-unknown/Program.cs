using System;

string command = Console.ReadLine();
switch (command) {
    case "done":
        Console.WriteLine("Marking today as done");
        break;
    case "list":
        Console.WriteLine("Listing habits");
        break;
    default:
        Console.WriteLine("Unknown command");
        break;
}
