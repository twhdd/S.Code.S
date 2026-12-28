using System;

string[] parts = Console.ReadLine().Split(' ');
var counter = new Counter();
counter.Changed += (sender, args) => Console.WriteLine($"Total: {counter.Total}");
foreach (string part in parts) {
    counter.Add(int.Parse(part));
}

class Counter
{
    public int Total { get; private set; }
    public event EventHandler Changed;

    public void Add(int amount)
    {
        Total += amount;
        if (amount != 0) {
            Changed?.Invoke(this, EventArgs.Empty);
        }
    }
}
