## Printing and reading

```java
System.out.println("Hello");         // show text and end the line
System.out.print("Name: ");          // show text, no new line
BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
String line = input.readLine();      // read one whole line of text
int age = Integer.parseInt(line);    // turn text into a number
```

## Types and sums

```java
int cups = 3;                        // whole number
boolean open = true;                 // true or false
char grade = 'B';                    // one character, single quotes
String city = "Lima";                // text, double quotes
int shares = 17 / 5;                 // 3, integer division drops the rest
int rest = 17 % 5;                   // 2, the remainder
total += cups;                       // add to what is there
```

## Comparing

```java
int a = 2;
int b = 3;
boolean same = a == b;                 // false, equal
boolean smaller = a < b;               // true, also <=, >, >=
boolean both = a > 0 && b > 0;         // both must be true
boolean either = a > 0 || b > 0;       // at least one must be true
boolean shut = !same;                  // not
String word = "yes";
boolean isYes = word.equals("yes");    // compare text with equals, never with ==
```

## Decisions

```java
if (age < 13) {
    System.out.println("child");
} else if (age < 20) {
    System.out.println("teen");
} else {
    System.out.println("adult");
}

switch (day) {
    case 1 -> System.out.println("Mon");
    case 2 -> System.out.println("Tue");
    default -> System.out.println("other");
}
```

## Loops

```java
for (int i = 0; i < 3; i++) {        // runs 0, 1, 2
    System.out.println(i);
}
int n = 3;
while (n > 0) {                      // test before each run
    n--;
}
String line;
while ((line = input.readLine()) != null) {   // read until the input ends
    System.out.println(line);
}
```

## Methods

```java
static int doubled(int value) {      // returns an int
    return value * 2;
}

static void show(String name) {      // returns nothing
    System.out.println(name);
}
```

## Arrays

```java
int[] scores = {40, 55, 70};         // fixed size, filled in
int[] zeros = new int[5];            // five zeros
int first = scores[0];               // counting starts at 0
int count = scores.length;           // length has no brackets
String[] parts = line.split(" ");    // split text on spaces
```

## Text

```java
String word = "hello";
int size = word.length();            // 5
char first = word.charAt(0);         // 'h'
String loud = word.toUpperCase();    // "HELLO"
String clean = "  hi ".trim();       // "hi"
boolean same = word.equals("hello"); // true
```

## Lists and maps

```java
List<String> names = new ArrayList<>();
names.add("Ana");                    // add to the end
names.get(0);                        // read by position
names.remove("Ana");                 // remove the first match
names.size();                        // how many

Map<String, Integer> prices = new HashMap<>();
prices.put("tea", 250);              // set a value
prices.get("tea");                   // read a value, or null if missing
prices.containsKey("tea");           // true or false
prices.getOrDefault("cake", 0);      // a fallback value
```

## Classes

```java
public class Loan {
    private final int days;          // hidden from other classes

    public Loan(int days) {          // constructor: same name as the class
        this.days = days;
    }

    public int getDays() {           // a getter reads the value
        return days;
    }
}

Loan loan = new Loan(3);
loan.getDays();                      // call a method on an object
```

## Inheritance and interfaces

```java
public class Item {                  // a normal class
    public int cost(int days) {
        return days * 100;
    }
}

public class Bike extends Item {     // Bike gets Item's fields and methods
    @Override
    public int cost(int days) {
        return super.cost(days) + 100;   // reuse the parent's version
    }
}

public abstract class Shape {        // cannot be made with new
    public abstract int sides();     // every subclass must write this
}

interface Discount {                 // a promise of methods
    int apply(int price);
}
```

## Packages and imports

```java
import java.util.ArrayList;          // use a class from another package
import java.util.List;
java.util.Arrays.sort(numbers);      // a full name needs no import
```

## Errors and files

```java
try {
    int value = Integer.parseInt(text);
} catch (NumberFormatException error) {
    System.out.println("not a number");
}

FileWriter writer = new FileWriter("sheet.txt");   // needs IOException handling
writer.write("line" + System.lineSeparator());
writer.close();
```

## Generics, lambdas and streams

```java
class Shelf<T> {                     // T is any type chosen by the caller
    private final List<T> items = new ArrayList<>();
    void add(T item) { items.add(item); }
}

IntPredicate even = x -> x % 2 == 0; // a short piece of code passed around
int evens = (int) Arrays.stream(numbers).filter(x -> x % 2 == 0).count();
int[] values = Arrays.stream(parts).mapToInt(Integer::parseInt).toArray();
```

## Records and enums

```java
enum Grade {
    EASY, MEDIUM, HARD
}

record Trail(String name, int km, Grade grade) {
}

String label = switch (trail.grade()) {
    case EASY -> "easy walk";
    case MEDIUM -> "steady climb";
    case HARD -> "long day";
};
```
