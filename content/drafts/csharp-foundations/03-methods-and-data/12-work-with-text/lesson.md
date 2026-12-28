---
slug: work-with-text
title: Clean up and check text
minutes: 10
---
A `string` has useful methods. You call one with a dot after the text: `name.Length`, `name.Trim()`. Some
methods give back a new text, and the original is left as it was.

By the end you can:

- remove spaces at the ends of text and measure its length
- change capitals and check what text contains

## Common string methods

| Method | Gives back |
|---|---|
| `Trim()` | the text with spaces removed from both ends |
| `Length` | how many characters there are (a property, so no brackets) |
| `ToUpperInvariant()` | the text in capitals, the same way on every computer |
| `Contains("ad")` | `true` when the text holds that part |
| `Substring(0, 3)` | the three characters from position 0 |

Two strings are equal when they hold the same characters, so `==` works on text. It is case-sensitive:
`"Ready"` is not `"ready"`.

```csharp
using System;

string word = "  Ready  ";
string tidy = word.Trim();
Console.WriteLine(tidy.ToUpperInvariant());
Console.WriteLine(tidy.Length);
Console.WriteLine(tidy.Contains("ad"));
Console.WriteLine(tidy.Substring(0, 3));
Console.WriteLine(tidy == "Ready");
```

It prints:

```text
READY
5
True
Rea
True
```

## How it runs

1. `Trim()` gives back `Ready` without the two spaces at each end, and `tidy` holds it.
2. `ToUpperInvariant()` makes a new text `READY`, and `WriteLine` prints it.
3. `Length` is 5, because `R`, `e`, `a`, `d` and `y` are five characters.
4. `Contains("ad")` finds `ad` inside `Ready`, so it is `True`.
5. `Substring(0, 3)` takes the characters at positions 0, 1 and 2, which is `Rea`.
6. `==` compares the characters, so `tidy == "Ready"` is `True`.

## Common mistakes

- Measuring before trimming: the spaces are counted in `Length`.
- Writing `Length()` with brackets: `Length` is a property. The compiler says it cannot be called like a method.
- Using `Substring` with a start past the end: the text is too short, and the program stops with an exception.

## Your task

Read one line of text. It may have spaces at either end. Trim it, then print three lines:

1. `Code: ` followed by the trimmed text in capitals.
2. `Length: ` followed by the length of the trimmed text.
3. `Starts with AB: ` followed by `True` or `False`, depending on whether the capitals start with `AB`.

For the input `  ab-123  `, print:

```text
Code: AB-123
Length: 6
Starts with AB: True
```

Print nothing else.
