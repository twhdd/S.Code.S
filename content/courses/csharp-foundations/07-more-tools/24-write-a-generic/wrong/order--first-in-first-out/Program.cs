using System;
using System.Collections.Generic;

string line = Console.ReadLine();
var pile = new Pile<int>();
if (line != "") {
    foreach (string part in line.Split(' ')) {
        pile.Push(int.Parse(part));
    }
}
while (pile.Count > 0) {
    Console.WriteLine(pile.PopFirst());
}

class Pile<T>
{
    private readonly List<T> items = new List<T>();

    public int Count => items.Count;

    public void Push(T item)
    {
        items.Add(item);
    }

    public T PopFirst()
    {
        T first = items[0];
        items.RemoveAt(0);
        return first;
    }
}
