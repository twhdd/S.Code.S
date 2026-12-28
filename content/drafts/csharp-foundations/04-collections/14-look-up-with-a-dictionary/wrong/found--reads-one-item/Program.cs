using System;
using System.Collections.Generic;

int count = int.Parse(Console.ReadLine());
var prices = new Dictionary<string, int>();
string[] first = Console.ReadLine().Split(' ');
prices[first[0]] = int.Parse(first[1]);
string query = Console.ReadLine();
if (prices.ContainsKey(query)) {
    Console.WriteLine(prices[query]);
} else {
    Console.WriteLine("Not stocked");
}
