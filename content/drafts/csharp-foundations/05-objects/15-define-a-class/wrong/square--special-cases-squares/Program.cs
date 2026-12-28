using System;

string[] parts = Console.ReadLine().Split(' ');
var garden = new Garden();
garden.Width = int.Parse(parts[0]);
garden.Height = int.Parse(parts[1]);
Console.WriteLine($"Garden area: {garden.Area()}");

class Garden
{
    public int Width;
    public int Height;

    public int Area()
    {
        if (Width == Height) {
            return Width;
        }
        return Width * Height;
    }
}
