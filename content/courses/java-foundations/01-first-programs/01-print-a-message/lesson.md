---
slug: print-a-message
title: Make Java say something
minutes: 7
---
A Java program is made of **classes**, and the instructions in them live in **methods**. Java starts at the
method called `main`.

By the end you can:

- say what each line around your instructions is for
- show a line of text on the screen
- write a comment that Java ignores

## The shape of a program

```java fragment
public class Main {
    public static void main(String[] args) {
        // your instructions go here
    }
}
```

`class Main` holds the program, and `main` is where it starts. The braces `{ }` mark where each begins and
ends. Later lessons explain `public`, `static` and `String[] args`; for now, keep them as they are.

## Printing text

`System.out.println` shows its text and then starts a new line. `System.out.print` stays on the line. Text
goes between quotation marks, and each instruction ends with a semicolon (`;`). Text after `//` is a
**comment**, which Java skips.

```java
public class Main {
    public static void main(String[] args) {
        // Say what is happening.
        System.out.println("The kettle is on");
        System.out.print("Two cups ");
        System.out.println("are ready");
    }
}
```

It prints:

```text
The kettle is on
Two cups are ready
```

## How it runs

1. Java finds `main` and runs its lines from the top.
2. The first `println` shows its text and ends the line.
3. `print` shows `Two cups ` and stays there.
4. The last `println` adds `are ready` and ends the line.

## Common mistakes

- Leaving out a semicolon: the compiler says `';' expected` and gives the line.
- Writing `system.out.println`: capital letters matter, and `System` has one.
- Dropping a closing brace: the compiler says `reached end of file while parsing`.

## Your task

Print these two lines, in this order, and nothing else:

```text
The engine is running
All systems go.
```
