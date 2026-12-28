---
slug: save-to-a-file
title: Save to a file
minutes: 10
---
A program can write text to a file, so the text is still there when it finishes, and read it back later. `FileWriter`
writes text to a file, and `FileReader` reads it. Both can fail, because the disk might be full or the file might be
missing, so `main` says `throws IOException` as before.

By the end you can:

- write lines to a file with `FileWriter`, and close the file when you finish
- read the lines back with `BufferedReader` wrapped around a `FileReader`
- put a line break at the end of each line you write, so the lines stay separate

## Writing a file

`new FileWriter("notes.txt")` opens the file, and `write` puts text into it. `write` does not add a line break, so add `\n`
yourself. `close()` makes sure everything is saved to the file.

```java fragment
FileWriter writer = new FileWriter("notes.txt");
writer.write("first line\n");
writer.close();
```

## Reading it back

`BufferedReader` can read a file just as it reads `System.in`. Wrap it around a `FileReader`, and call `readLine` until
it gives `null`, as in chapter 5.

```java fragment
BufferedReader reader = new BufferedReader(new FileReader("notes.txt"));
String line = reader.readLine();
reader.close();
```

## A whole example

```java
import java.io.BufferedReader;
import java.io.FileReader;
import java.io.FileWriter;
import java.io.IOException;

public class Main {
    public static void main(String[] args) throws IOException {
        FileWriter writer = new FileWriter("notes.txt");
        writer.write("first line\n");
        writer.write("second line\n");
        writer.close();

        BufferedReader reader = new BufferedReader(new FileReader("notes.txt"));
        String line;
        while ((line = reader.readLine()) != null) {
            System.out.println("Read: " + line);
        }
        reader.close();
    }
}
```

It prints:

```text
Read: first line
Read: second line
```

## How it runs

1. `FileWriter` opens `notes.txt` for writing. Each `write` puts one line, with its `\n`, into the file.
2. `close()` saves the file, so it is complete before it is read.
3. `FileReader` opens the same file, and `readLine` gives back each line in order.
4. `reader.close()` releases the file. Each line is printed after `Read: `.

## Common mistakes

- Leaving out `\n`. All the lines then run together on one line when they are read back.
- Reading a file before it is closed, so the last lines may not have been saved yet. Call `close()` before you read.
- Opening a file that does not exist with `FileReader`. The program stops with `FileNotFoundException`, which is a kind of `IOException`.

## Your task

Read names from the input, one per line, until it ends. Save each name on its own line in a file called `sheet.txt`,
then read the file back. Print each name with its number, starting at 1, as `N. NAME`. After the list, print `Total: N`.

For the input:

```text input
Ana
Ben
Cy
```

the output is:

```text
1. Ana
2. Ben
3. Cy
Total: 3
```

Names keep their spaces, so `Ana Maria` stays on one line. Print nothing else.
