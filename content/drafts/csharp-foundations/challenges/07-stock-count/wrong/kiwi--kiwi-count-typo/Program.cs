using System;
using System.Collections.Generic;

var stock = new Dictionary<string, int>();
stock["apple"] = 4;
stock["kiwi"] = 6;

string item = Console.ReadLine();
if (stock.ContainsKey(item)) {
    Console.WriteLine(stock[item]);
} else {
    Console.WriteLine(0);
}
