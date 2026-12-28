## Printing and reading

```csharp
using System;

Console.WriteLine("Hello");      // print text, then start a new line
Console.Write("same line ");     // print text and stay on this line
string line = Console.ReadLine(); // read one line of input as text
int count = int.Parse(line);     // turn text such as "5" into the number 5
```

## Variables and types

```csharp
int boxes = 3;                   // whole number
double weight = 2.5;             // number with a decimal point
bool ready = true;               // true or false, printed as True or False
string owner = "Ana";            // text in double quotation marks
var city = "Oslo";               // the compiler works out the type: string
string label = $"{owner} has {boxes} boxes"; // $ puts values inside braces
```

## Sums and division

```csharp
int total = 2 + 3 * 4;           // 14, multiplication first
int share = 17 / 5;              // 3, whole-number division drops the rest
int rest = 17 % 5;               // 2, the remainder
double half = 7 / 2.0;           // 3.5, a double keeps the decimal part
total += 5;                      // add 5 to total
```

## Text

```csharp
string tidy = "  Ready ".Trim();  // "Ready", spaces removed from both ends
int size = tidy.Length;          // 5, a property, so no brackets
string loud = tidy.ToUpperInvariant(); // "READY"
bool hasAd = tidy.Contains("ad"); // true
string part = tidy.Substring(0, 3); // "Rea", from position 0
bool same = tidy == "Ready";     // == compares the characters
string[] pieces = "a b c".Split(' '); // three pieces
```

## Comparing and combining

```csharp
int age = 14;
bool hasCard = true;
bool teen = age >= 13 && age <= 19;   // both must be true
bool discount = age < 5 || age >= 65; // at least one must be true
bool notReady = !hasCard;             // ! flips true and false
bool same = age == 14;                // == compares two values
bool different = age != 14;
```

## Decisions

```csharp
using System;

int score = 75;
if (score >= 90) {
    Console.WriteLine("A");
} else if (score >= 50) {
    Console.WriteLine("pass");
} else {
    Console.WriteLine("try again");
}

string word = Console.ReadLine();
switch (word) {
    case "add":
    case "plus":
        Console.WriteLine("adding");
        break;                   // every case ends with break
    default:
        Console.WriteLine("unknown");
        break;
}

string message = word switch {   // switch expression gives back one value
    "add" => "adding",
    _ => "unknown"
};
```

## Loops

```csharp
using System;

for (int seat = 1; seat <= 3; seat++) {
    Console.WriteLine(seat);     // 1, 2, 3
}

int tries = 0;
while (tries < 2) {
    tries++;                     // the test is checked before each round
}

do {
    tries--;                     // runs once before the test
} while (tries > 0);

for (int row = 1; row <= 2; row++) {
    for (int col = 1; col <= 3; col++) {
        Console.Write("#");      // a loop inside a loop
    }
    Console.WriteLine();
}
```

## Methods

```csharp
using System;

Console.WriteLine(Doubled(4));   // 8

int Doubled(int number)          // return type, name, parameters
{
    return number * 2;
}

void Show(string text)           // void gives nothing back
{
    Console.WriteLine(text);
}

int Fee(int minutes = 60)        // a default value, used when left out
{
    return minutes;
}
```

Methods written among the statements are local functions. Every statement must come before the first `class`, `record`,
`interface` or other type in the file.

## Arrays

```csharp
using System;

int[] scores = new int[3];       // three places, each 0
scores[0] = 70;                  // index starts at 0
int[] primes = { 2, 3, 5 };      // made with values
int last = primes[primes.Length - 1]; // 5
for (int i = 0; i < primes.Length; i++) {
    Console.WriteLine(primes[i]);
}
```

## Lists

```csharp
using System;

using System.Collections.Generic;

var names = new List<string>();  // needs the using line above
names.Add("Milk");
int count = names.Count;         // property, no brackets
foreach (string name in names) {
    Console.WriteLine(name);
}
names.Remove("Milk");            // take one item out
```

## Dictionaries

```csharp
using System;

using System.Collections.Generic;

var prices = new Dictionary<string, int>();
prices["pen"] = 3;               // store, or replace an existing value
if (prices.ContainsKey("pen")) {
    Console.WriteLine(prices["pen"]); // read only a key that exists
}
prices.Remove("pen");
```

Do not depend on the order of the pairs in a dictionary.

## Classes

```csharp
using System;

var shelf = new Shelf();         // make an object
shelf.Width = 80;                // set a public field
shelf.Height = 2;
Console.WriteLine(shelf.Area()); // call a method, prints 160

class Shelf
{
    public int Width;            // a field
    public int Height;

    public int Area()            // a method
    {
        return Width * Height;
    }
}
```

## Constructors and properties

```csharp
var mug = new Mug("tea", 250);   // calls the constructor

class Mug
{
    public Mug(string drink, int millilitres)
    {
        Drink = drink;           // store the values in the properties
        Millilitres = millilitres;
    }

    public string Drink { get; }             // read only, set in the constructor
    public int Millilitres { get; private set; } // others may read, only the class may set

    public void Sip()
    {
        Millilitres -= 10;
    }
}
```

## Inheritance

```csharp
using System;

var seat = new ChildSeat(40);
Console.WriteLine(seat.Total(3)); // 60, inherited from Seat

class Seat
{
    public Seat(int price)
    {
        Price = price;
    }

    public int Price { get; }

    public int Total(int count)
    {
        return Price * count;
    }
}

class ChildSeat : Seat
{
    public ChildSeat(int adultPrice) : base(adultPrice / 2)
    {
    }
}
```

## Override and abstract

```csharp
using System;

var square = new Square(3);
Console.WriteLine(square.Area());

abstract class Shape             // cannot be made with new
{
    public abstract int Area();  // every derived class writes this
}

class Square : Shape
{
    public Square(int side)
    {
        Side = side;
    }

    public int Side { get; }

    public override int Area()
    {
        return Side * Side;
    }
}
```

A `virtual` method in a base class can be replaced in a derived class with `override`.

## Interfaces

```csharp
using System;

var pen = new Pen();
Console.WriteLine(pen.TotalPrice());

interface IPriced                // a list of methods a class promises to write
{
    int TotalPrice();
}

class Pen : IPriced
{
    public int TotalPrice()
    {
        return 5;
    }
}
```

## Exceptions

```csharp
using System;

try
{
    int number = int.Parse(Console.ReadLine());
    Console.WriteLine(number * 2);
}
catch (FormatException)          // only this kind of error is caught
{
    Console.WriteLine("Not a number");
}
```

## Files

```csharp
using System.IO;

File.WriteAllText("notes.txt", "one line");   // replaces what was there
File.AppendAllText("notes.txt", "\nmore");   // adds to the end
File.WriteAllLines("list.txt", new[] { "a", "b" });
string[] lines = File.ReadAllLines("list.txt");
```

## LINQ

```csharp
using System;
using System.Linq;

int[] numbers = { 4, 9, 2, 7 };
int big = numbers.Where(n => n > 3).Count();   // 3 numbers are above 3
int total = numbers.Sum();                     // 22
int top = numbers.Max();                       // 9
var sorted = numbers.OrderBy(n => n).ToList(); // smallest first: 2, 4, 7, 9
Console.WriteLine($"{big} {total} {top}");     // 3 22 9
Console.WriteLine(string.Join(" ", numbers));  // 4 9 2 7
```

## Generics

```csharp
using System.Collections.Generic;


var pile = new Pile<int>();      // a pile of whole numbers

class Pile<T>                    // T is filled in when the class is used
{
    private readonly List<T> items = new List<T>();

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
```

## Delegates and lambdas

```csharp
using System;

Func<int, int> twice = x => x * 2;   // a lambda stored in a variable
Console.WriteLine(twice(5));         // 10

int Plus3(int n) { return n + 3; }
Func<int, int> rule = Plus3;         // a method name, without brackets
```

## Events

```csharp
using System;

var counter = new Counter();
counter.Changed += (sender, args) => Console.WriteLine(counter.Total);
counter.Add(5);                      // prints 5

class Counter
{
    public int Total { get; private set; }
    public event EventHandler Changed;

    public void Add(int amount)
    {
        Total += amount;
        Changed?.Invoke(this, EventArgs.Empty); // ?. skips the call when nobody listens
    }
}
```

## Records and patterns

```csharp
using System;

var sale = new Sale("shirt", 20);
var cheaper = sale with { Price = 15 }; // a copy, with Price changed
Console.WriteLine(Band(cheaper.Price));  // fair

static string Band(int price) => price switch
{
    < 10 => "cheap",
    < 50 => "fair",
    _ => "premium"
};

record Sale(string Item, int Price);   // values, plus a readable ToString
```

Patterns such as `< 10` and `_` are tried from the top, and the first match wins.
