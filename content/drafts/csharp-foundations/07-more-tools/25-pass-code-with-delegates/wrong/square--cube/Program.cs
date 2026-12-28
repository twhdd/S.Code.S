using System;
using System.Collections.Generic;

string[] parts = Console.ReadLine().Split(' ');
Func<int, int> rule;
if (parts[0] == "double") {
    rule = x => x * 2;
} else if (parts[0] == "square") {
    rule = x => x * x * x;
} else {
    rule = x => -x;
}
var results = new List<string>();
for (int i = 1; i < parts.Length; i++) {
    results.Add(rule(int.Parse(parts[i])).ToString());
}
Console.WriteLine(string.Join(" ", results));
