---
slug: work-with-text
title: Work with text
minutes: 10
---
A `String` holds text, and it comes with built-in methods, which are actions you call with a dot. This lesson uses
four: `length()` counts the characters, `charAt` picks out one character, `toUpperCase()` and `toLowerCase()` change
the capital letters, and `equals` checks whether two texts hold the same letters.

By the end you can:

- count the characters in a `String` with `length()`
- pick one character with `charAt`, counting positions from 0
- compare two `String` values with `equals`, not `==`

## Reading characters

The characters of `"Noon"` sit at positions 0 to 3, so `word.charAt(0)` is `N` and `word.charAt(1)` is `o`.
`word.length()` is 4, one more than the last position. A `char` holds one character and prints like text.

Methods like `length()` need the brackets, even when they are empty. Without them, Java does not know you mean
to run the method.

## Changing capitals

`toUpperCase()` gives back a new `String` with every letter in capitals. `toLowerCase()` does the same with small
letters. The original text does not change, so keep the result if you need it: `String shout = word.toUpperCase();`.

Joining works on text too. `reversed += letter` adds the letter to the end of `reversed`, the same as
`reversed = reversed + letter`. Starting from `""`, the empty text, this builds a new text one letter at a time.

## Comparing text

Use `equals` to ask whether two texts hold the same letters:

```java fragment
String first = "level";
if (first.equals("level")) {
    System.out.println("Same letters");
}
```

Do not use `==` for text. It asks whether two values are the same object, which is not the same question, and it can
give the wrong answer.

## A whole example

```java
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        String word = input.readLine();

        System.out.println("Length: " + word.length());
        System.out.println("Shout: " + word.toUpperCase());
        System.out.println("Second letter: " + word.charAt(1));
    }
}
```

The input is:

```text input
Noon
```

It prints:

```text
Length: 4
Shout: NOON
Second letter: o
```

## How it runs

1. `readLine` gives the text `Noon`, which `word` holds.
2. `word.length()` counts four characters.
3. `word.toUpperCase()` makes a new text `NOON`. `word` still holds `Noon`.
4. `word.charAt(1)` is the character at position 1, which is `o`.

## Common mistakes

- Writing `word.length` without brackets. The compiler says `cannot find symbol`, because `length` is a method on `String`.
- Writing `word.charAt(4)` for a four-letter word. The last position is 3, so the program stops with `StringIndexOutOfBoundsException`.
- Comparing with `==`, as in `if (answer == "yes")`. It can seem to work and then fail. Use `answer.equals("yes")`.

## Your task

Read one word with letters only. Print four lines:

- `Length: N`, the number of characters in the word
- `Shout: WORD`, the word in capitals
- `First letter: c`, the first character, exactly as it was typed
- `Palindrome: yes` if the word reads the same backwards, ignoring capitals, otherwise `Palindrome: no`

For the input `level`, the output is:

```text
Length: 5
Shout: LEVEL
First letter: l
Palindrome: yes
```

Print nothing else.
