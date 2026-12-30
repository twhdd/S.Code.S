---
slug: write-a-generic
title: Write a generic
minutes: 10
---
A **generic** class has a type inside `< >` that is filled in when the class is used. `ArrayList<String>` and
`HashMap<String, Integer>` are generic classes that Java provides. You can write your own: put `<T>` after the class
name, and use `T` for the type in its fields and methods. `T` is a placeholder. The code that uses the class chooses the real type.

By the end you can:

- write a generic class with a type parameter `<T>`
- use the same generic class with two different types in one program
- read a value of type `T` with a method that returns it

## A generic class

`T` is the name of the type parameter. Any name works, but `T` is the common choice for one type.

```java fragment
class Box<T> {
    private T item;

    void put(T value) {
        item = value;
    }

    T take() {
        return item;
    }
}
```

`Box<String>` then holds `String` values, and `Box<Integer>` holds `Integer` values. The same class serves both.

## Using it with two types

Each use names its type in `< >`. The type cannot be a plain `int`; use `Integer`, which Java converts to and from `int` automatically.

```java fragment
Box<String> label = new Box<>();
label.put("tea");
Box<Integer> count = new Box<>();
count.put(3);
int more = count.take() + 1;   // 4
```

## A whole example

```java
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

class Box<T> {
    private T item;

    void put(T value) {
        item = value;
    }

    T take() {
        return item;
    }
}

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        String name = input.readLine();
        int size = Integer.parseInt(input.readLine());

        Box<String> label = new Box<>();
        label.put(name);
        Box<Integer> shelf = new Box<>();
        shelf.put(size * 2);

        System.out.println("Label: " + label.take());
        System.out.println("Slots: " + shelf.take());
    }
}
```

The input is:

```text input
Jam
4
```

It prints:

```text
Label: Jam
Slots: 8
```

## How it runs

1. `Box<String>` holds the label `Jam`, and `Box<Integer>` holds the number 8, which is `4 * 2`.
2. `label.take()` returns the `String`, which is joined to the text `Label: `.
3. `shelf.take()` returns an `Integer`, which the `+` turns into text, so `8` prints.

## Common mistakes

- Using a plain type in `< >`, as in `Box<int>`. The compiler says `unexpected type`, and you need `Box<Integer>` instead.
- Putting a value of the wrong type in, such as `label.put(4)` on a `Box<String>`. The compiler says `incompatible types`.
- Leaving out `< >` when you make the object, as in `new Box()`. The class then loses its type, and the compiler gives a warning rather than the type you wanted.

## Your task

Read two lines. The first holds words separated by spaces, and the second holds whole numbers separated by spaces.
Use a generic class `Shelf<T>` with three methods: `add(T item)`, `get(int position)` and `size()`. Store the words
in a `Shelf<String>`, and the numbers in a `Shelf<Integer>`.

Print three lines:

- `Words: N`, the number of words
- `Last word: W`, the last word
- `Total: T`, the sum of the numbers

For the input:

```text input
red green blue
4 5 6
```

the output is:

```text
Words: 3
Last word: blue
Total: 15
```

Print nothing else.
