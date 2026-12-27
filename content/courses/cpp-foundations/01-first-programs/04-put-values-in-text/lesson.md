---
slug: put-values-in-text
title: Put values into a sentence
minutes: 7
---
One `std::cout` can send several things, one after another. Each `<<` adds the next piece:

```cpp
int cats = 2;
std::cout << "I have " << cats << " cats.\n";
```

This prints `I have 2 cats.` The spaces you want to see go **inside** the quotation marks.

## Your task

Make a `std::string` called `name` with `Noor` and an `int` called `pages` with `12`. Using both
variables, print:

```text
Noor read 12 pages today.
That is 84 pages a week.
```

Let C++ work out the weekly number from `pages`.
