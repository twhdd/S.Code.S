---
slug: receipt-line
title: Build a receipt line
minutes: 5
---
`scanf` can read a word, then a number, one after the other. A word needs an array to hold it. `%15s` reads at most 15 characters, so the word and its end marker always fit in 16 places:

```c fragment
char item[16] = "";
int price = 0;
scanf("%15s %d", item, &price);
```

The space in the format skips the space between the word and the number. `printf` prints a word with `%s` and a whole number with `%d`.

## Your task

Read an item and its whole-number price. The item is one word of up to 15 letters, with no spaces. Print the item, then a colon and a space, then the price. For the input `tea 3`, print:

```text
tea: 3
```
