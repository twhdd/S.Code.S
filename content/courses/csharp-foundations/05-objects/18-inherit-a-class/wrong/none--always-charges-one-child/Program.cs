using System;

string[] parts = Console.ReadLine().Split(' ');
var child = new ChildTicket(int.Parse(parts[0]));
Console.WriteLine($"Child total: {child.Total(Math.Max(1, int.Parse(parts[1])))}");

class Ticket
{
    public Ticket(int price)
    {
        Price = price;
    }

    public int Price { get; }

    public int Total(int count)
    {
        return Price * count;
    }
}

class ChildTicket : Ticket
{
    public ChildTicket(int adultPrice) : base(adultPrice / 2)
    {
    }
}
