---
slug: save-to-a-file
title: Save notes to a file and read them back
minutes: 11
---
A program can keep its results in a file, so they are still there after the program ends. The `File` class
has simple methods for this. `File.WriteAllLines` writes an array of text, one item to a line. `File.ReadAllLines`
reads the lines back into an array. Both need `using System.IO;`.

In this app every run starts in an empty folder, so a file lasts only while the program runs.

By the end you can:

- write lines of text to a file and read them back
- use the lines you read in the same program

## Writing and reading

`File.WriteAllText` writes one text, and it replaces what was in the file. `File.AppendAllText` adds to the end
instead. The file name is a text value, and a file with that name is created in the program's folder if it is
missing.

```csharp
using System;
using System.IO;

File.WriteAllText("hello.txt", "Hi there\nSee you");
string[] lines = File.ReadAllLines("hello.txt");
Console.WriteLine(lines.Length);
Console.WriteLine(lines[1]);
```

It prints:

```text
2
See you
```

## How it runs

1. `File.WriteAllText` creates `hello.txt` and writes two lines into it. The `\n` starts the second line.
2. `File.ReadAllLines` opens the file and gives back an array with one item per line.
3. `lines.Length` is 2, the number of lines in the file.
4. `lines[1]` is the second line, which is `See you`.

## Common mistakes

- Expecting `WriteAllText` to add to the file: it replaces the old contents. Use `AppendAllText` to add.
- Reading a file that does not exist: the program stops with a `FileNotFoundException`. Write it first.
- Forgetting `using System.IO;`: the compiler does not know the name `File`.

## Your task

The input has two parts. The first line is a count, `n`, of at least 1. Each of the next `n` lines is a note.
Notes can have spaces in them, and each note is a whole line.

Write all the notes to a file named `notes.txt`, one to a line, in order. Then read the file back and print each
line with its number, starting at 1, in the form `1: first note`.

For the input `2`, `milk`, `eggs`, print:

```text
1: milk
2: eggs
```

Print nothing else.
