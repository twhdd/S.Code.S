using System;

string[] parts = Console.ReadLine().Split(' ');
int first = int.Parse(parts[1]);
int second = int.Parse(parts[2]);
Shape shape;
if (parts[0] == "rectangle") {
    shape = new Rectangle(first, second);
} else {
    shape = new Triangle(first, second);
}
Console.WriteLine($"Area: {shape.Area()}");

abstract class Shape
{
    public abstract int Area();
}

class Rectangle : Shape
{
    public Rectangle(int width, int height)
    {
        Width = width;
        Height = height;
    }

    public int Width { get; }
    public int Height { get; }

    public override int Area()
    {
        return Width * Height;
    }
}

class Triangle : Shape
{
    public Triangle(int bottom, int height)
    {
        Bottom = bottom;
        Height = height;
    }

    public int Bottom { get; }
    public int Height { get; }

    public override int Area()
    {
        return (Bottom * Height + 1) / 2;
    }
}
