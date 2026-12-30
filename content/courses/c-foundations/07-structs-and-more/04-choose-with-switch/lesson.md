---
slug: choose-with-switch
title: Choose with switch
minutes: 10
---
When one value is compared with several fixed values, `switch` is often shorter than a chain of `if` and `else if`. The value in brackets is compared with each `case` label in turn. The code after the matching label runs until a `break` leaves the switch. `default` runs when no label matches:

```c
#include <stdio.h>

int main(void) {
    char letter = 'B';
    switch (letter) {
        case 'A':
            printf("first\n");
            break;
        case 'B':
            printf("second\n");
            break;
        default:
            printf("other\n");
            break;
    }
    return 0;
}
```

This prints:

```text
second
```

Each label is a fixed value, written in the same form as the value in brackets. Here the labels are characters in single quotes, as in the text lessons.

Without a `break`, the code keeps going into the next case:

```c fragment
switch (letter) {
    case 'A':
        printf("first\n");
    case 'B':
        printf("second\n");
        break;
}
```

With `letter` set to `'A'`, this prints `first` and then `second`, because nothing stopped the first case. Put a `break` at the end of every case, unless you mean the code to run on into the next one.

`scanf(" %c", &letter);` reads one character. The space before `%c` skips any spaces or line breaks in front of the letter, so `%c` takes the first character that is not a space or a line break. Set the letter to `'?'` before you read it, as the earlier lessons did with numbers.

## Your task

Read one letter, `S`, `M` or `L`, as the size of a drink. Set the letter to `'?'` before you read it. Use a `switch` to print the price of that size in cents: `S` is 250, `M` is 350 and `L` is 450. Any other letter prints `no such size`. If the input is `M`, print `350`. If the input is `X`, print `no such size`.
