---
slug: keep-data-private
title: Keep data private
minutes: 10
---
A `private` field can be used only by the code of its own class. Other code must go through the class's methods. This
keeps the rules in one place: a method can refuse a value that is not allowed, and nothing else can break the rule by
changing the field directly.

By the end you can:

- mark a field `private`, and read it through a getter method
- keep a value inside a range, using `Math.min` and `Math.max` in a method
- explain why `battery.level = 500;` from outside the class does not compile

## Private fields and getters

Put `private` in front of a field. Code outside the class can no longer read or change it with a dot. To let other code
read the value, write a **getter**: a method, by convention named `getLevel`, that returns the field.

```java fragment
class Battery {
    private int level;

    int getLevel() {
        return level;
    }
}
```

## Rules in methods

A method can keep a value in range. `Math.min(100, level + amount)` is the smaller of 100 and the new level, so a
battery can never go above 100. `Math.max(0, level - amount)` is the larger of 0 and the new level, so it never goes below 0.

```java fragment
void charge(int amount) {
    level = Math.min(100, level + amount);
}
```

`Math` is in `java.lang`, which Java loads for every program, so it needs no `import`.

## A whole example

```java
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

class Heater {
    private int setting;

    void turnUp(int steps) {
        setting = Math.min(5, setting + steps);
    }

    int getSetting() {
        return setting;
    }
}

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        int steps = Integer.parseInt(input.readLine());

        Heater heater = new Heater();
        heater.turnUp(steps);
        System.out.println("Setting: " + heater.getSetting());
    }
}
```

The input is:

```text input
7
```

It prints:

```text
Setting: 5
```

## How it runs

1. `new Heater()` makes an object whose `setting` starts at `0`.
2. `turnUp(7)` computes `setting + steps`, which is 7.
3. `Math.min(5, 7)` is 5, so the setting is stored as 5 and not 7.
4. `getSetting()` returns the private field to `main`, which prints `5`.

## Common mistakes

- Writing `heater.setting = 9;` in `main`. The compiler says `setting has private access in Heater`.
- Changing the field directly in a method without checking the range, as in `level = level + amount;`. The value can then go past 100. Use `Math.min` in that method.
- Forgetting the `private` word. The program still runs, but nothing stops other code from breaking the rule.

## Your task

Read one line with three whole numbers, separated by spaces: a battery's starting level (0 to 100), the amount to
charge, and the amount to use. Make a `Battery` with private `level` that starts at the first number. Then charge it by the second
number, and use the third. The level must stay between 0 and 100. Print one line: `Level: N%`.

For the input `40 25 30`, the output is:

```text
Level: 35%
```

Print nothing else. The checks look only at the printed line, so they cannot tell whether you used `private`. That rule is for you to keep.
