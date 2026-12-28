---
slug: look-up-with-a-hashmap
title: Look up with a HashMap
minutes: 10
---
A `HashMap` stores pairs: a **key** and the **value** that goes with it. Give it a key and it finds the value at once,
which is why it is used for price lists, word counts and similar lookups. `HashMap<String, Integer>` has `String` keys and
`Integer` values. It is in `java.util`, so it needs an `import`.

By the end you can:

- store a value with `put`, and read it with `get`
- check whether a key is there with `containsKey` before you read it
- replace a value by putting the same key again

## Putting and getting

`put` stores a value under a key. If the key already exists, its value is replaced. `get` returns the value for a key,
and `containsKey` returns `true` when the key is present.

```java fragment
Map<String, Integer> prices = new HashMap<>();
prices.put("tea", 250);
prices.put("tea", 300);                 // replaces the 250
System.out.println(prices.get("tea"));  // 300
System.out.println(prices.containsKey("cake"));  // false
```

`Integer` is the object form of `int`, so a value of type `Integer` can be read as an `int`, as in `int price = prices.get("tea");`.

## Checking before reading

If you ask `get` for a key that is not there, it returns `null`. Using that `null` as a number stops the program.
So check with `containsKey` first, and only read the value when the key is there.

```java fragment
if (prices.containsKey("cake")) {
    System.out.println(prices.get("cake"));
} else {
    System.out.println("not stocked");
}
```

## A whole example

```java
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.HashMap;
import java.util.Map;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        Map<String, Integer> stock = new HashMap<>();

        String line = input.readLine();
        while (!line.equals("done")) {
            String[] parts = line.split(" ");
            stock.put(parts[0], Integer.parseInt(parts[1]));
            line = input.readLine();
        }
        String[] wanted = {"pens", "rulers"};
        for (String item : wanted) {
            if (stock.containsKey(item)) {
                System.out.println(item + ": " + stock.get(item));
            } else {
                System.out.println(item + ": none");
            }
        }
    }
}
```

The input is:

```text input
pens 12
rulers 4
done
```

It prints:

```text
pens: 12
rulers: 4
```

## How it runs

1. Each line before `done` is split. The name becomes the key and the number the value, so `pens` maps to 12.
2. The loop reads the next line each time, and stops at `done`.
3. For `pens`, `containsKey` is true, so its value 12 is printed.
4. `rulers` is also there, so its value 4 is printed.

## Common mistakes

- Calling `get` for a key that is missing, then using the `null` result as a number. Check with `containsKey` first.
- Using `==` to compare a key to text. Use `equals`, as in chapter 3, lesson 4.
- Expecting the keys to come out in the order you added them. A `HashMap` gives no order, so do not print its keys in a loop unless you sort them.

## Your task

Read lines of the form `ITEM PRICE`, one per line, until a line that says `end`. A later line for an item replaces its earlier price.
Then read the remaining lines, one item name each, until the input ends. For each name, print one line:

- `NAME: PRICEp` if the item has a price, where `p` is the letter p for pence
- `NAME: not stocked` if it does not

For the input:

```text input
tea 250
cake 300
end
cake
tea
```

the output is:

```text
cake: 300p
tea: 250p
```

Print nothing else.
