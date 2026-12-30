---
slug: text-as-chars
title: Change text one letter at a time
minutes: 9
---
Text is an array of `char`, so you can change it one character at a time. `word[0] = 'B';` replaces the first character. Single quotes make one character, so `'B'` is the letter B. `"B"` would be a text:

```c
#include <stdio.h>

int main(void) {
    char word[8] = "Cat";
    word[0] = 'B';
    printf("%s\n", word);
}
```

This prints:

```text
Bat
```

`%s` prints a whole text, from its first character up to the end marker. `%c` prints one character, as before. The end marker stays where it was, so the text still ends after the `t`.

To change every `-` into a space, walk through the text as the walk-through lesson did, and replace each character that matches:

```c fragment
for (int i = 0; word[i] != '\0'; i++) {
    if (word[i] == '-') {
        word[i] = ' ';
    }
}
```

## Your task

Read a word of up to 15 characters with `fgets` and `strcspn`, as in the read-a-line lesson. Replace every small letter `a` with `@`, then print the word. A capital `A` stays as it is. If the input is `banana`, print:

```text
b@n@n@
```
