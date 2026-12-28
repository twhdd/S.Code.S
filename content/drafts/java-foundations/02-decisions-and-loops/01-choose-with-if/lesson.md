---
slug: choose-with-if
title: Choose with if
minutes: 9
---
An `if` statement runs its block only when its condition is true. A condition is a question with a yes or no
answer, such as `age < 5`. Add `else if` and `else` to choose between several blocks. Java checks the conditions
from the top. The first true one runs, and the rest are skipped.

By the end you can:

- compare numbers with `<`, `<=`, `>`, `>=`, `==` and `!=`
- combine two conditions with `&&` (both must be true) and `||` (at least one must be true)
- put the tests in an order that gives the right answer

## Comparing and combining

`==` asks "is equal to?". It has two equals signs, because one `=` puts a value into a variable. `!=` means "not
equal to". `&&` is true only when both sides are true. `||` is true when at least one side is true.

```java fragment
if (temperature < 0) {
    System.out.println("Ice warning");
} else if (temperature < 10 || raining == 1) {
    System.out.println("Take a coat");
} else {
    System.out.println("Light jacket is fine");
}
```

The rain flag is a whole number, not a `true` or `false` value, so this lesson uses `1` to mean yes and `0` to mean no.

## Order matters

Java tests the conditions from the top. Once one is true, its block runs and the others are skipped. So a
value of `-3` runs the first block, and never reaches `temperature < 10`. Put the most specific test first.

## A whole example

```java
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        int temperature = Integer.parseInt(input.readLine());
        int raining = Integer.parseInt(input.readLine());

        if (temperature < 0) {
            System.out.println("Ice warning");
        } else if (temperature < 10 || raining == 1) {
            System.out.println("Take a coat");
        } else {
            System.out.println("Light jacket is fine");
        }
    }
}
```

The input is two lines, the temperature and then the rain flag:

```text input
8
0
```

It prints:

```text
Take a coat
```

## How it runs

1. The first `readLine` gives `8`, the temperature. The second gives `0`, so it is not raining.
2. `8 < 0` is false, so the block after `if` is skipped and Java moves to the next test.
3. `8 < 10` is true, so the `||` test is true. The block prints `Take a coat`.
4. The `else` block is skipped, because a test above already ran.

## Common mistakes

- Writing `if (temperature = 0)` with one equals sign. The compiler says `incompatible types: int cannot be converted to boolean`. Use `==` to compare.
- Writing `5 < age < 10`, as in maths. The compiler says `bad operand types for binary operator '<'`. Split it into `age > 5 && age < 10`.
- Putting `temperature < 10` before `temperature < 0`. The program still compiles, but it never prints the ice warning, because `-3` is also below 10.

## Your task

A pool lets in children under 5 for free. Anyone aged 5 or over needs a pass. The first line of input is the
age, and the second is `1` if the person has a pass, or `0` if not. Print one line:

- `Free entry` for an age under 5
- `Entry with pass` for an age of 5 or more with a pass
- `Pay at the desk` for anyone else

Print nothing else.
