using System;
using System.Collections.Generic;

int count = int.Parse(Console.ReadLine());
var prices = new Dictionary<string, int>();
for (int i = 0; i < count; i++) {
    string[] parts = Console.ReadLine().Split(' ');
    if (!prices.ContainsKey(parts[0])) {
        prices[parts[0]] = int.Parse(parts[1]);
    }
}
string query = Console.ReadLine();
if (prices.ContainsKey(query)) {
    Console.WriteLine(prices[query]);
} else {
    Console.WriteLine("Not stocked");
}
