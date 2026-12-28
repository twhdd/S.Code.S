using System;

string[] parts = Console.ReadLine().Split(' ');
var rectangle = new Rectangle(int.Parse(parts[0]), int.Parse(parts[1]));
Console.WriteLine($"Area: {rectangle.Area()}");
Console.WriteLine($"Perimeter: {rectangle.Perimeter()}");

class Rectangle
{
    public int Width;
    public int Height;

    public Rectangle(int width, int height)
    {
        this.Width = width;
        this.Height = height;
    }

    public int Area()
    {
        return Width * Height;
    }

    public int Perimeter()
    {
        return 2 * (Width + Height);
    }
}
