---
slug: walk-through-text
title: Walk through text
minutes: 10
---
Text in C is an array of `char`: one character after another, with the end marked by a special character, `'\0'`. Single quotes make one character, so `'\0'` is the end marker and `'a'` is the letter a.

Read the text the way the read-a-line lesson did, so that it ends with the end marker:

```c fragment
char word[16] = "";
fgets(word, sizeof word, stdin);
word[strcspn(word, "\n")] = '\0';
```

`char word[16]` holds 16 characters, and `word[0]` is the first one. Counting starts at 0, so `word[1]` is the second. A text that starts with `"Max"` fills the first three places and leaves the rest as the end marker.

A loop can walk through the text, using the position as its counter. It runs while the character is not the end marker:

```c
#include <stdio.h>

int main(void) {
    char word[16] = "Max";
    for (int i = 0; word[i] != '\0'; i++) {
        printf("%c\n", word[i]);
    }
}
```

This prints:

```text
M
a
x
```

`%c` prints one character. `%d` would print its number code instead.

## Your task

Read a word of up to 15 characters, and print each character on its own line. If the input is `Hi`, print `H` and then `i`, each on its own line.
