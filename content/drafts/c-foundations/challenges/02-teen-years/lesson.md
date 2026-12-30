---
slug: teen-years
title: Is it a teen age
minutes: 6
---
`&&` joins two tests into one condition. The condition is true only when both tests are true.

A comparison is true or false, but C does not print those words for you. Pick the word with `if` and `else`:

```c fragment
if (age >= 13 && age <= 19) {
    printf("true\n");
} else {
    printf("false\n");
}
```

## Your task

Read an age. Print `true` when it is from 13 up to and including 19, and `false` otherwise.
