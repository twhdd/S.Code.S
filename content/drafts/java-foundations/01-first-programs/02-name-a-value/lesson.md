---
slug: name-a-value
title: Name a value
minutes: 8
---
A **variable** is a named place that holds one value. Java needs to know the **type** of each variable, which says what kind of value it holds. You write the type once, when you declare the variable.

By the end you can:

- declare variables of the types `int`, `double`, `boolean`, `char` and `String`
- join text and numbers with `+`
- explain why `2 + 3` and `"2" + "3"` give different results

## Types and declarations

`int` holds whole numbers, such as `12`. `double` holds numbers with a decimal point, such as `2.5`. `boolean` holds `true` or `false`. `char` holds one character in single quotation marks, such as `'A'`. `String` holds text in double quotation marks, such as `"Oak Street"`. The basic type names are in lower case. `String` starts with a capital letter.

A declaration gives the type, a name and a starting value:

```java fragment
int loaves = 12;
```

Later, `loaves = 10;` changes the value. The type is not written again.

## Joining text and numbers

`+` adds two numbers. When either side is text, `+` joins the two into one piece of text. `"Loaves: " + 12` gives `Loaves: 12`. But `"2" + "3"` gives the text `23`, not the number `5`, because `"2"` and `"3"` are text.

```java
public class Main {
    public static void main(String[] args) {
        String shop = "Oak Street Bakery";
        int loaves = 12;
        int sold = 5;
        int left = loaves - sold;
        boolean open = true;
        char grade = 'A';
        double price = 2.5;

        System.out.println(shop);
        System.out.println("Loaves left: " + left);
        System.out.println("Open: " + open);
        System.out.println("Grade: " + grade);
        System.out.println("Price: " + price);
    }
}
```

It prints:

```text
Oak Street Bakery
Loaves left: 7
Open: true
Grade: A
Price: 2.5
```

## How it runs

1. Each declaration makes a variable and puts a value in it. `shop` holds text, `loaves` and `sold` hold whole numbers.
2. `left` becomes `12 - 5`, which is `7`. The `-` takes one number away from another.
3. Each `println` joins a label to a value with `+`. The `boolean` and `double` values print as `true` and `2.5`.

## Common mistakes

- Writing `string shop`: the compiler says `cannot find symbol` and points at `string`. The type is `String`.
- Writing `int price = 2.5;`: the compiler says `possible lossy conversion from double to int`. A whole-number variable cannot hold a decimal point.
- Writing `char grade = 'AB';`: the compiler says `unclosed character literal`. A `char` holds one character only; use `String` for more.
- Using a variable before its line: the compiler says `cannot find symbol`, because Java has not seen the declaration yet.

## Your task

Declare three variables: `shop` (a `String`) holding `Corner Bakery`, `baked` (an `int`) holding `40`, and `sold` (an `int`) holding `33`. Print the shop name on the first line. On the second line print `Left over: 7`, where the 7 is worked out from `baked` and `sold`, not typed in. Print nothing else.

The output must be:

```text
Corner Bakery
Left over: 7
```
