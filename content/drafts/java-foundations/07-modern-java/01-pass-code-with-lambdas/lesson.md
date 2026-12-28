---
slug: pass-code-with-lambdas
title: Pass code with lambdas
minutes: 10
---
A **lambda** is a short piece of code written in place, and it can be passed to a method like a value. It has parameters
on the left, then `->`, then the expression to run. The method that receives it decides when to run it, and how often.

By the end you can:

- write a lambda with one parameter, `n -> n % 2 == 0`
- pass a lambda to a method whose parameter has a matching type
- use the standard type `IntPredicate` for a test that gives `true` or `false`

## The shape of a lambda

With one parameter, the brackets around it can be left out. The expression is run each time the lambda is called, and its
result is what the lambda gives back. A test, which gives `true` or `false`, is written the same way.

```java fragment
n -> n % 2 == 0
```

This lambda is true for the even numbers. It can be stored in an `IntPredicate` variable, which is a type that
promises a method `test(int)` returning `boolean`. Lambdas are written where that type is expected.

```java fragment
IntPredicate isEven = n -> n % 2 == 0;
System.out.println(isEven.test(4));   // true
```

## Passing a lambda to a method

A method can take an `IntPredicate` as a parameter. The caller then passes a different test each time, and the method
does the same work with each one.

```java fragment
static int countWhere(int[] values, IntPredicate test) {
    int count = 0;
    for (int value : values) {
        if (test.test(value)) {
            count++;
        }
    }
    return count;
}
```

`IntPredicate` lives in `java.util.function`, so it needs an `import` line.

## A whole example

```java
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.function.IntPredicate;

public class Main {
    static int countWhere(int[] values, IntPredicate test) {
        int count = 0;
        for (int value : values) {
            if (test.test(value)) {
                count++;
            }
        }
        return count;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        String[] parts = input.readLine().split(" ");
        int[] numbers = new int[parts.length];
        for (int i = 0; i < parts.length; i++) {
            numbers[i] = Integer.parseInt(parts[i]);
        }

        System.out.println("Odd: " + countWhere(numbers, n -> n % 2 == 1));
        System.out.println("Big: " + countWhere(numbers, n -> n >= 100));
    }
}
```

The input is:

```text input
3 100 7 250
```

It prints:

```text
Odd: 2
Big: 2
```

## How it runs

1. The numbers are 3, 100, 7 and 250.
2. `countWhere` calls the lambda `n -> n % 2 == 1` for each number. Only 3 and 7 are odd, so it counts 2.
3. The second call passes a different lambda, `n -> n >= 100`. The numbers 100 and 250 pass, so it counts 2.
4. The same method did both jobs, because the test was passed in.

## Common mistakes

- Writing the lambda with a type that does not match, such as passing `n -> n > 0` where a method wants a `String`. The compiler says `incompatible types`.
- Writing `test.test(value)` as `test(value)`. The test is a method on the object passed in, so the call needs the name of the variable.
- Changing a local variable that a lambda reads. A lambda can read a local variable only if that variable is never changed after it is set, so the compiler says `local variables referenced from a lambda expression must be final or effectively final`.

## Your task

Read one line of whole numbers, separated by spaces. Use the method `countWhere` with a lambda passed to it, and print two lines:

- `Even: N`, the count of even numbers
- `Over ten: N`, the count of numbers greater than 10

For the input `1 2 11 12`, the output is:

```text
Even: 2
Over ten: 2
```

Print nothing else. Negative numbers are possible, and -4 is even.
