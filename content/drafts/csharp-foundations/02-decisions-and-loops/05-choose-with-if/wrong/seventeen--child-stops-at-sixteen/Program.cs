using System;

int age = int.Parse(Console.ReadLine());

if (age < 5) {
    Console.WriteLine("free");
} else if (age < 17) {
    Console.WriteLine("child");
} else if (age < 65) {
    Console.WriteLine("adult");
} else {
    Console.WriteLine("senior");
}
