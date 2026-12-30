---
slug: compare-and-measure-text
title: Compare and measure text
minutes: 10
---
Two functions from `<string.h>` answer questions about text. `strlen` counts the characters before the end marker. `strcmp` compares two texts letter by letter, and gives 0 when they are the same:

```c
#include <stdio.h>
#include <string.h>

int main(void) {
    char word[8] = "Max";
    int length = strlen(word);
    printf("%d\n", length);
    if (strcmp(word, "Max") == 0) {
        printf("same\n");
    }
}
```

This prints:

```text
3
same
```

`word` has 8 places, but `strlen` counts only the 3 characters before the end marker. `int length = strlen(word);` stores that count, so `printf` can print it.

`strcmp` gives 0 when the texts are the same, and another number when they differ, so test it with `== 0`. Always compare texts with `strcmp`, not `==`: `==` does not compare the letters of two texts. `strcmp` also treats a capital letter as different from a small one.

## Your task

Read a word of up to 15 characters with `fgets` and `strcspn`. Print how many characters it has, on one line. Then print `match` if the word is exactly `cat`, or `no match` if it is not. If the input is `cat`, print:

```text
3
match
```
