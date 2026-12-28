using System;

string[] parts = Console.ReadLine().Split(' ');
var sale = new Sale(parts[0], int.Parse(parts[1]));
var discounted = sale with { Price = sale.Price - sale.Price / 10 };
Console.WriteLine($"{sale.Item}: {Band(sale.Price)}");
Console.WriteLine($"Discounted: {Band(discounted.Price)}");

static string Band(int price) => price switch
{
    < 10 => "cheap",
    < 50 => "fair",
    _ => "premium"
};

record Sale(string Item, int Price);
