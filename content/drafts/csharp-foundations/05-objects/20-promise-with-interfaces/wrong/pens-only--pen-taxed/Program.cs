using System;
using System.Collections.Generic;

int count = int.Parse(Console.ReadLine());
var items = new List<IPriced>();
for (int i = 0; i < count; i++) {
    string[] parts = Console.ReadLine().Split(' ');
    int price = int.Parse(parts[1]);
    if (parts[0] == "book") {
        items.Add(new Book(price));
    } else {
        items.Add(new Pen(price));
    }
}
int total = 0;
foreach (IPriced item in items) {
    total += item.TotalPrice();
}
Console.WriteLine($"Total: {total}");

interface IPriced
{
    int TotalPrice();
}

class Book : IPriced
{
    public Book(int price)
    {
        Price = price;
    }

    public int Price { get; }

    public int TotalPrice()
    {
        return Price + Price / 10;
    }
}

class Pen : IPriced
{
    public Pen(int price)
    {
        Price = price;
    }

    public int Price { get; }

    public int TotalPrice()
    {
        return Price + Price / 10;
    }
}
