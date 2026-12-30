---
slug: count-a-letter
title: Count one letter
minutes: 7
---
Read the word with `scanf`, and give `%15s` a width so the word fits its array. Then read the letter after it. The space in the format skips the space between them:

```c fragment
char word[16] = "";
char letter = ' ';
scanf("%15s %c", word, &letter);
```

`%c` reads one character into a `char`. Walk through the word as the text lessons did, and count each place where the letter matches.

## Your task

Read a word of up to 15 letters, then a letter. Print how many times the letter appears in the word. Capital and small letters are different, so `A` does not match `a`. For the input `banana n`, print `2`.
