## Printing and reading

```c
#include <stdio.h>
int main(void) {
    int pens = 0;
    scanf("%d", &pens);                     // read a whole number into pens
    printf("Pens: %d\n", pens);             // \n starts a new line
    printf("Cost: %.2f\n", pens * 0.75);    // %.2f: a double with 2 decimals
    return 0;
}
```

Given this input:

```text input
4
```

it prints:

```text
Pens: 4
Cost: 3.00
```

```c fragment
int stock = 12;                 // a whole number: int
double rate = 1.5;              // a number with a point: double
char shelf = 'B';               // one character, in single quotes: char
```

```c fragment
printf("%d\n", 7 / 2);          // 3: dividing whole numbers drops the rest
printf("%d\n", 7 % 2);          // 1: the remainder
printf("%d\n", (2 + 3) * 4);    // 20: brackets are worked out first
printf("%d %.2f %c\n", stock, rate, shelf);   // %d int, %.2f double, %c char
```

```c fragment
int shelves = 0;                // give a variable a value before reading into it
scanf("%d", &shelves);          // & gives scanf the address to store the number in
```

```c fragment
char name[16] = "";                     // room for 15 characters and the end marker
fgets(name, sizeof name, stdin);        // reads a whole line; a longer one is cut short
name[strcspn(name, "\n")] = '\0';       // strcspn, from <string.h>, finds the line break
printf("Name: %s\n", name);             // %s prints the text in a char array
```

## Decisions

```c fragment
int temperature = 12;
if (temperature >= 20) {
    printf("Warm\n");
} else if (temperature >= 10) {
    printf("Mild\n");
} else {
    printf("Cold\n");                   // runs when no test above was true
}
```

```c fragment
int same = a == b;              // == compares (a single = stores): 1 when equal, 0 when not
int more = a > b;               // != < <= and >= compare in the same way
int allowed = a || (b && c);    // && is worked out before ||: brackets make it clear
```

```c fragment
if (age >= 65 || hasPass == 1) {    // || : one true side is enough
    printf("Discount\n");
}
if (age >= 65 && hasPass == 1) {    // && : both sides must be true
    printf("Free ride\n");
}
if (!(age < 18)) {                  // ! turns true into false, and false into true
    printf("Adult\n");
}
```

```c fragment
int age = 0;
int pass = 0;
scanf("%d %d", &age, &pass);    // two whole numbers: one %d and one & for each
```

## Loops

```c
#include <stdio.h>
int main(void) {
    for (int i = 1; i <= 3; i++) {      // start; test; then i++ after each run
        printf("%d\n", i);
    }
    return 0;
}
```

This prints:

```text
1
2
3
```

```c fragment
int total = 0;                          // set the start value before the loop
for (int i = 1; i <= 3; i++) {
    total = total + i;                  // add to the running total
}
```

```c fragment
char word[16] = "Max";
for (int i = 0; word[i] != '\0'; i++) { // stop at the end marker '\0'
    printf("%c\n", word[i]);
}
```

```c fragment
int count = 3;
for (int i = 0; i < count; i++) {
    int number = 0;
    scanf("%d", &number);               // each call reads the next whole number
    printf("%d\n", number);
}
```

```c fragment
int value = 1;
while (value < 10) {                    // repeat while the test is true
    value = value * 2;                  // change what the test looks at, or it never stops
}
```

```c fragment
for (int i = 1; i <= 10; i++) {
    printf("%d\n", i);
    if (i == 4) {
        break;                          // leave the loop at once
    }
}
```

## Functions

```c
#include <stdio.h>
int double_it(int value) {              // write the function above main
    return value * 2;                   // return sends the answer back
}
int main(void) {
    printf("%d\n", double_it(21));
    return 0;
}
```

This prints:

```text
42
```

```c fragment
void print_line(void) {                 // void: gives nothing back; (void): takes nothing in
    printf("----\n");
}
```

```c fragment
void print_double(int value) {          // value is a copy: the caller's number is unchanged
    printf("%d\n", value * 2);
}
```

```c fragment
int number = 7;
print_double(number);                   // prints 14
print_double(10);                       // prints 20
```

```c fragment
int subtract(int first, int second) {   // the arguments match the parameters in order
    return first - second;
}
```

```c fragment
printf("%d\n", subtract(10, 3));        // 7
```

```c fragment
void print_first(char text[]) {         // an array is not copied: this is the caller's text
    printf("%c\n", text[0]);
}
```

## Arrays and text

```c fragment
int prices[4] = {3, 5, 8, 2};           // 4 places, numbered 0 to 3
prices[2] = 9;                          // = changes one place
printf("%d\n", prices[3]);              // 2: the last place
```

```c fragment
for (int i = 2; i >= 0; i--) {          // i-- takes 1 away after each run
    printf("%d\n", prices[i]);
}
```

```c fragment
int values[4] = {0};                    // every place starts at 0
for (int i = 0; i < 4; i++) {
    scanf("%d", &values[i]);            // & goes in front of the place
}
```

```c fragment
int total(int values[], int count) {    // the caller's array, not a copy; count is its size
    int sum = 0;
    for (int i = 0; i < count; i++) {
        sum = sum + values[i];
    }
    return sum;
}
```

```c fragment
char word[8] = "Cat";                  // 3 letters, the end marker and room to spare
word[0] = 'B';                          // one character, in single quotes
printf("%s\n", word);                   // prints Bat
```

```c fragment
int length = strlen(word);              // characters before the end marker
printf("%d\n", length);                 // 3; strlen is in <string.h>
if (strcmp(word, "Max") == 0) {         // 0: the same text; never compare text with ==
    printf("same\n");
}
```

Build text with `snprintf`, not `sprintf`. `sprintf` has no size, so it can write past the end of the array.

```c fragment
char label[8] = "";                     // room for 7 characters and the end marker
int number = 42;
snprintf(label, sizeof label, "No. %d", number);    // never more than 7 characters
printf("%s\n", label);                              // prints No. 42
```

## Pointers and memory

```c fragment
int number = 7;
int *where = &number;           // & gives the address; int * is a pointer to an int
printf("%d\n", *where);         // * goes to that address and reads the value: 7
*where = 9;                     // * also writes: number is now 9
int other = 9;
where = &other;                 // no * here: the pointer itself now points at other
```

```c fragment
void level_up(int *level) {     // a pointer holds an address
    *level = *level + 1;        // change the value at that address
}
```

```c fragment
int level = 3;
level_up(&level);               // level is now 4
```

```c fragment
int first = 4;
int second = 7;
int temp = first;               // save the first value, or the next line loses it
first = second;
second = temp;                  // first is now 7 and second is now 4
```

A count of 0 needs no memory, so skip `malloc` in that case. `malloc`, `free` and `realloc` come from `<stdlib.h>`.

```c fragment
int *values = malloc(count * sizeof(int));  // room for count whole numbers
if (values == NULL) {                       // NULL means no memory was given
    return 1;
}
for (int i = 0; i < count; i++) {
    values[i] = 0;                          // malloc does not set values: set each first
}
free(values);                               // give the memory back when finished
```

`realloc` changes the size of a block you already have. It may move the block, so use the pointer it returns. Put that result in a temporary pointer first, so a failure does not lose the old block. `realloc(NULL, size)` works like `malloc(size)`.

```c
#include <stdio.h>
#include <stdlib.h>
int main(void) {
    int *values = NULL;
    for (int i = 1; i <= 3; i++) {
        int *bigger = realloc(values, i * sizeof(int));   // room for i whole numbers
        if (bigger == NULL) {
            free(values);               // the old block is still there after a failure
            return 1;
        }
        values = bigger;                // use the new pointer: the block may have moved
        values[i - 1] = i * 10;
    }
    printf("%d\n", values[0] + values[1] + values[2]);
    free(values);
    return 0;
}
```

This prints:

```text
60
```

`scanf` gives back how many values it read, so a loop can stop when the input ends:

```c fragment
int number = 0;
while (scanf("%d", &number) == 1) {     // 1 when a number was read; the loop stops at the end
    printf("%d\n", number);
}
```

## Structs and more

```c fragment
struct Rectangle {              // a new type with two members
    int width;
    int height;
};                              // the ; after the closing brace is required
```

```c fragment
struct Rectangle box;           // one variable of that type
box.width = 4;                  // . picks a member
box.height = 3;
printf("%d\n", box.width * box.height);     // 12
```

```c
#include <stdio.h>
struct Hero {
    int health;
};
void take_hit(struct Hero *hero, int damage) {
    hero->health = hero->health - damage;   // -> reads or sets a member through a pointer
}
int main(void) {
    struct Hero hero;
    hero.health = 50;
    take_hit(&hero, 20);                    // pass the address, so the change stays
    printf("%d\n", hero.health);
    return 0;
}
```

This prints:

```text
30
```

```c fragment
struct Rectangle boxes[2];      // room for two rectangles
boxes[1].width = 20;            // [ ] picks a place, then . picks a member
```

```c fragment
char letter = 'B';
switch (letter) {
    case 'A':
        printf("first\n");
        break;
    case 'B':
        printf("second\n");
        break;                  // without break, the code runs into the next case
    default:
        printf("other\n");      // runs when no case matches
        break;
}
```

Set the letter before reading it, then read with a space in front of `%c`. The space skips spaces and line breaks before the letter.

```c fragment
char letter = '?';
scanf(" %c", &letter);          // reads the first character that is not a space
```

`qsort`, from `<stdlib.h>`, sorts an array. It needs the array, its count, the size of one place, and a comparison function. It does not keep equal items in their original order, so break ties with a second field.

```c fragment
int compare_numbers(const void *first, const void *second) {
    const int *a = first;
    const int *b = second;
    if (*a < *b) {
        return -1;                  // negative: first goes before second
    }
    if (*a > *b) {
        return 1;                   // positive: first goes after second
    }
    return 0;                       // 0: equal
}
```

```c fragment
int numbers[4] = {30, 10, 40, 20};
qsort(numbers, 4, sizeof(numbers[0]), compare_numbers);    // array, count, size, compare
```

```c fragment
struct Player {
    char name[16];
    int score;
};
```

```c fragment
int by_score(const void *first, const void *second) {
    const struct Player *a = first;
    const struct Player *b = second;
    if (a->score > b->score) {
        return -1;                  // higher score first
    }
    if (a->score < b->score) {
        return 1;
    }
    return strcmp(a->name, b->name);    // equal scores: name order, from <string.h>
}
```

```c fragment
struct Player players[3];
players[0].name[0] = '\0';      // a failed read keeps this value
players[0].score = 0;
// %15s: at most 15 characters, no & (the name is an array); %d needs &
scanf("%15s %d", players[0].name, &players[0].score);
```
