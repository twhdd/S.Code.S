---
slug: sort-with-qsort
title: Sort with qsort
minutes: 12
---
`qsort`, from `<stdlib.h>`, sorts an array of any type. You give it four things: the array, how many places it has, how many bytes one place takes, and a comparison function. `sizeof(numbers[0])` gives the size of one place:

```c
#include <stdio.h>
#include <stdlib.h>

int compare_numbers(const void *first, const void *second) {
    const int *a = first;
    const int *b = second;
    if (*a < *b) {
        return -1;
    }
    if (*a > *b) {
        return 1;
    }
    return 0;
}

int main(void) {
    int numbers[4] = {30, 10, 40, 20};
    qsort(numbers, 4, sizeof(numbers[0]), compare_numbers);
    for (int i = 0; i < 4; i++) {
        printf("%d\n", numbers[i]);
    }
    return 0;
}
```

This prints:

```text
10
20
30
40
```

`qsort` calls the comparison function again and again, each time with pointers to two places. The function returns a negative number when the first place belongs before the second, a positive number when it belongs after, and 0 when they are equal.

Its parameters have the type `const void *`: a pointer to a place of any type, which the function only reads. In C, a `void *` turns into any other pointer type without a cast, so `const int *a = first;` is enough. The word `const` says that the function will not change the value. `*a` is the value that `a` points at.

`qsort` does not keep equal places in their original order. So when two items can be equal in the field you sort by, the comparison must look at a second field, and the result is the same every time. Use `strcmp` to compare names, as in the lesson on comparing text. This struct holds a name and a score, and the function sorts by score, highest first, with equal scores in name order:

```c fragment
struct Player {
    char name[16];
    int score;
};

int by_score(const void *first, const void *second) {
    const struct Player *a = first;
    const struct Player *b = second;
    if (a->score > b->score) {
        return -1;
    }
    if (a->score < b->score) {
        return 1;
    }
    return strcmp(a->name, b->name);
}
```

To read a name into `players[i].name`, use `scanf("%15s", players[i].name);`. `%15s` reads one word of at most 15 characters, so the word and its end marker always fit in the 16 places. The name needs no `&`, because it is already an array, as the arrays passed to functions were. Before you read a player, set the first place of the name to `'\0'` and the score to 0. A failed read leaves each place as it was, so a missing word becomes an empty name, and a missing score becomes 0.

## Your task

Read three players. Each one is a name of up to 15 letters, with no spaces, then a whole-number score. Store them in an array of three `struct Player`, and set the first place of each name to `'\0'` and each score to 0 before you read it. Sort the array with `qsort`, so that the highest score comes first, and players with the same score are in name order. Then print each player on its own line: the name, a space, and the score.

If the input is:

```text input
Zoe 70 Ali 90 Bo 70
```

print:

```text
Ali 90
Bo 70
Zoe 70
```

If the input is `Cy 40 Dee 55 Eve 10`, print `Dee 55`, `Cy 40` and `Eve 10`, each on its own line.
