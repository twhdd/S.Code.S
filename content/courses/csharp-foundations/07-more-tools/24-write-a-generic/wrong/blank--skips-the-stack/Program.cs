using System;
using System.Collections.Generic;

string line = Console.ReadLine();
if (line == "") {
    Console.WriteLine(0);
    return;
}
var pile = new Pile<int>();
foreach (string part in line.Split(' ')) {
    pile.Push(int.Parse(part));
}
while (pile.Count > 0) {
    Console.WriteLine(pile.Pop());
}

class Pile<T>
{
    private readonly List<T> items = new List<T>();

    public int Count => items.Count;

    public void Push(T item)
    {
        items.Add(item);
    }

    public T Pop()
    {
        T last = items[items.Count - 1];
        items.RemoveAt(items.Count - 1);
        return last;
    }
}
