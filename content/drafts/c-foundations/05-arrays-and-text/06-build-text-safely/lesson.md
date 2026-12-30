---
slug: build-text-safely
title: Build text safely
minutes: 9
---
`printf` prints text to the screen. `snprintf` builds text in an array instead. It is given the array, the size of the array, and then the same format and values that `printf` takes:

```c
#include <stdio.h>

int main(void) {
    char label[8] = "";
    int number = 42;
    snprintf(label, sizeof label, "No. %d", number);
    printf("%s\n", label);
}
```

This prints:

```text
No. 42
```

`sizeof label` is the size of the array, 8 places here, as it was for `fgets`. The last place must hold the end marker, so `snprintf` keeps at most 7 characters. A longer text is cut short, as `fgets` cuts a line that is too long.

Do not use `sprintf` for this. It has no size, so a long text writes past the end of the array.

## Your task

Read a whole number with `scanf` and `&`, as in the read-a-number lesson. Build the text `Item ` followed by the number in `char label[8]`, using `snprintf`. Print the label. If the input is `7`, print `Item 7`. If the input is `12345`, print `Item 12`, because the label holds only 7 characters.
