---
slug: look-up-with-a-dictionary
title: Find a value by its name
minutes: 10
---
A `Dictionary<TKey, TValue>` stores pairs: a key, and the value that goes with it. You find a value by
giving its key, the way you look up a word in a real dictionary.

By the end you can:

- store values under keys and read them back
- check whether a key is there before you use it

## Keys and values

`prices["pen"] = 3;` stores 3 under the key `"pen"`. Storing under a key that already exists replaces the
old value. Reading `prices["pen"]` gives back 3. Reading a key that is missing stops the program with an
exception, so check first with `ContainsKey`.

Do not depend on the order of the pairs in a dictionary. Look values up by their key instead.

```csharp
using System;
using System.Collections.Generic;

var ages = new Dictionary<string, int>();
ages["Ana"] = 31;
ages["Ben"] = 27;
ages["Ana"] = 32;

Console.WriteLine(ages["Ana"]);
Console.WriteLine(ages.ContainsKey("Cy"));
Console.WriteLine($"Ben is {ages["Ben"]}");
```

It prints:

```text
32
False
Ben is 27
```

## How it runs

1. `new Dictionary<string, int>()` makes an empty dictionary with text keys and whole-number values.
2. The first `Ana` line stores 31. The later `Ana` line replaces it with 32.
3. `ages["Ana"]` gives back 32.
4. `ContainsKey("Cy")` is `False`, because nobody called `Cy` was stored.
5. The last line reads `Ben` and fills it into the text with `$`.

## Common mistakes

- Reading a missing key with `[]`: the program stops with a `KeyNotFoundException`. Check `ContainsKey` first.
- Writing the wrong type in the angle brackets: a `Dictionary<string, int>` cannot store text as its value.
- Printing every pair in a `foreach` and expecting the same order each time: the order is not part of the design.

## Your task

The input has three parts, each on its own line:

1. A count `n` of price lines, at least 1.
2. `n` lines, each holding an item name and its price, separated by a space.
3. One line holding the name to look up.

Store the prices in a dictionary. If the name appears more than once, the later line wins. Then print the
price of the name you looked up, or `Not stocked` if the name is not in the dictionary.

For the input `2`, `pen 3`, `cup 7`, `cup`, print:

```text
7
```

Print nothing else.
