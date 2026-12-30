---
slug: count-the-vowels
title: Count the vowels
minutes: 10
---
A function can take text too. Write the parameter as `char text[]`. Inside the function, `text[0]` is the first letter, as in this example:

```c
#include <stdio.h>

void print_first(char text[]) {
    printf("%c\n", text[0]);
}

int main(void) {
    char word[8] = "Max";
    print_first(word);
}
```

This prints:

```text
M
```

To look at every letter, loop until the end marker `'\0'`, as the walk-through lesson did. The function does not get a copy of the letters. It works on the same array that `main` made.

To test a letter, put a `char` in a variable and compare it with `==`, using single quotes around the letter. `||` joins the tests, so the condition is true when any one of them is true:

```c fragment
char letter = text[i];
if (letter == 'a' || letter == 'A') {
    count = count + 1;
}
```

## Your task

In a word game, a team's score is the number of vowels in its name. Read a team name of up to 15 letters with `fgets` and `strcspn`, as in the read-a-line lesson. Write a function `vowel_score` that counts the letters `a`, `e`, `i`, `o` and `u`, in either small or capital letters, and returns the count. `y` does not count. Print `Score: ` followed by the score. If the input is `Audio`, print `Score: 4`. If the input is `rhythm`, print `Score: 0`.
