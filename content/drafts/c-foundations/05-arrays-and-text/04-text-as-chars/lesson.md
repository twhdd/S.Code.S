---
slug: text-as-chars
title: Change text one letter at a time
minutes: 9
---
Text is an array of `char`, so you can change it one letter at a time. `word[0] = 'B';` replaces the first letter. Single quotes make one character, so `'B'` is the letter B. `"B"` would be a text:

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

`%s` prints a whole text, from its first letter up to the end marker. `%c` prints one character, as before. The end marker stays where it was, so the text still ends after the `t`.

To change every `a`, walk through the text as the walk-through lesson did, and replace each letter that matches:

```c fragment
for (int i = 0; word[i] != '\0'; i++) {
    if (word[i] == 'a') {
        word[i] = '@';
    }
}
```

## Your task

Read a word of up to 15 letters with `fgets` and `strcspn`, as in the read-a-line lesson. Replace every small letter `a` with `@`, then print the word. A capital `A` stays as it is. If the input is `banana`, print:

```text
b@n@n@
```
