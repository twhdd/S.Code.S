using System;

string[] parts = Console.ReadLine().Split(' ');
var tank = new Tank(int.Parse(parts[0]));
tank.Add(int.Parse(parts[1]));
Console.WriteLine($"Level: {tank.Level}");

class Tank
{
    public Tank(int capacity)
    {
        Capacity = capacity;
    }

    public int Capacity { get; }
    public int Level { get; private set; }

    public void Add(int litres)
    {
        if (Level + litres <= Capacity) {
            Level += litres;
        }
    }
}
