---
slug: grow-an-arraylist
title: Grow an ArrayList
minutes: 10
---
An array has a fixed size. An **ArrayList** grows as you add to it, and shrinks when you remove from it. It is a
**generic** collection: `ArrayList<String>` holds `String` values, and the type inside `< >` says which kind. Its
type is `List`, which is in the package `java.util`, so the program needs two `import` lines.

By the end you can:

- make an `ArrayList` and add, read and remove items with its methods
- read lines until the input ends, using `readLine` and a `null` check
- explain what `remove` does when the item is not in the list

## Adding, reading and removing

`add` puts an item at the end. `get(0)` reads the item at a position, counting from 0, like an array. `size()` is the
number of items. `remove` takes out the first item that matches the text you give it. If the item is not there,
nothing happens, and no error is reported.

```java fragment
List<String> items = new ArrayList<>();
items.add("milk");
items.add("eggs");
items.remove("milk");
System.out.println(items.get(0));   // eggs
System.out.println(items.size());   // 1
```

The empty `<>` after `ArrayList` asks Java to fill in the type from the variable, here `String`.

## Reading until the input ends

`readLine` returns `null` when there is no more input. A loop can keep reading while the answer is not `null`. The
assignment is in the brackets, so the line is stored and tested in one step:

```java fragment
String line;
while ((line = input.readLine()) != null) {
    System.out.println(line);
}
```

## A whole example

```java
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.List;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        List<String> guests = new ArrayList<>();

        String line;
        while ((line = input.readLine()) != null) {
            guests.add(line);
        }
        System.out.println("Guests: " + guests.size());
        System.out.println("Last: " + guests.get(guests.size() - 1));
    }
}
```

The input is:

```text input
Ola
Ben
Amir
```

It prints:

```text
Guests: 3
Last: Amir
```

## How it runs

1. Each `readLine` gives one name, which `add` puts at the end of `guests`.
2. When the input has no more lines, `readLine` returns `null`, and the loop ends.
3. `guests.size()` is 3.
4. `guests.get(2)` is the last name, `Amir`, because the positions count from 0.

## Common mistakes

- Writing `items[0]` for a list. A list uses `get(0)`, and `[ ]` is only for arrays. The compiler says `array required, but List<String> found`.
- Using `get` with a position past the end. The program stops with `IndexOutOfBoundsException`.
- Calling `input.readLine()` a second time inside the loop, which skips every other line. Read once in the loop's brackets, and use that one value.

## Your task

Read lines until the input ends. Each line is either `add NAME` or `remove NAME`, with one word for the name.

- `add` puts the name at the end of a list.
- `remove` takes out the first matching name. If the name is not in the list, do nothing.

At the end, print each name left in the list on its own line, in order, then print `Count: N`, where N is the number of names left.

For the input:

```text input
add milk
add eggs
remove milk
```

the output is:

```text
eggs
Count: 1
```

Print nothing else.
