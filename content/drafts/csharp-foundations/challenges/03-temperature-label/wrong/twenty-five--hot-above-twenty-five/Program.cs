using System;

int temperature = int.Parse(Console.ReadLine());
if (temperature < 10) {
    Console.WriteLine("cold");
} else if (temperature <= 25) {
    Console.WriteLine("mild");
} else {
    Console.WriteLine("hot");
}
