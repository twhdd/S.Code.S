using System;
using System.Collections.Generic;

var stock = new Dictionary<string, int>();
stock["apple"] = 4;
stock["kiwi"] = 7;

string item = Console.ReadLine();
Console.WriteLine(stock[item]);
