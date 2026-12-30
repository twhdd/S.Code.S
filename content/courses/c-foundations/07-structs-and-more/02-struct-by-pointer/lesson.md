---
slug: struct-by-pointer
title: Change a struct through a pointer
minutes: 10
---
A function that is given a struct gets a copy of it, just as it gets a copy of a plain `int`. Changing the copy does not change the caller's struct:

```c fragment
void take_hit(struct Hero hero, int damage) {
    hero.health = hero.health - damage;
}
```

To change the caller's struct, pass its address, and make the parameter a pointer to a struct. Here is a whole program:

```c
#include <stdio.h>

struct Hero {
    int health;
};

void take_hit(struct Hero *hero, int damage) {
    hero->health = hero->health - damage;
}

int main(void) {
    struct Hero hero;
    hero.health = 50;
    take_hit(&hero, 20);
    printf("%d\n", hero.health);
    return 0;
}
```

This prints:

```text
30
```

`struct Hero *hero` is a pointer to a `struct Hero`, and `&hero` is the address of `hero` in `main`. Inside the function, `hero->health` is the `health` member of the struct that `hero` points at. The arrow is short for `(*hero).health`: `*hero` is the struct itself, and `.` picks its member. The brackets are needed there, because `.` binds more tightly than `*`. The arrow saves writing them.

With the struct passed by address, `hero->health = hero->health - damage;` changes the struct that `main` made, so `main` prints the new health. The fragment above, which passed the struct itself, would change only its copy, and `main` would still print 50.

## Your task

Read the hero's starting health, then the damage, as two whole numbers. Store the health in a `struct Hero` in `main`. Write `take_hit`, which takes a pointer to a `struct Hero` and an `int` damage. It takes the damage off the health through the pointer, but never below 0: if the damage is more than the health, the health becomes 0. Call `take_hit` with the address of the hero, then print the health that is left. Set the health and the damage to 0 before you read them. If the input is `50 20`, print `30`. If the input is `10 25`, print `0`.
