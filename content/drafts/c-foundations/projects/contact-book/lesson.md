---
slug: contact-book
title: Contact book
minutes: 75
kind: final
---
This project keeps a list of contacts in memory. It uses most of this course: structs, text in arrays, `strcmp`, `snprintf`, and memory that grows with `realloc`.

**Words.** `scanf("%31s %31s", name, number)` reads two words into `char name[32]` and `char number[32]`. Only 31 characters are read into a word, and the end marker takes the 32nd place. Any characters left over stay in the input and are read as the next word, so keep each name and number within 31 characters. `scanf` gives back how many words it read, so `== 2` checks that both were there. The `add` command tests for both words in one line:

```c fragment
if (strcmp(command, "add") == 0 && scanf("%31s %31s", name, number) == 2) {
```

The `&&` runs its right side only when its left side is true, so the words are read only when the command is `add`. Read each command the same way as in the pixel canvas, with `scanf("%7s", command)`.

**A contact.** A struct can hold text. Each contact has a name and a number:

```c fragment
struct Contact {
    char name[32];
    char number[32];
};
```

**The list.** `struct Contact *contacts` points to the first contact in memory. It starts as `NULL`, and `count` is how many contacts are in use. The list grows one place at a time, as in the lesson on growing memory with `realloc`. Ask `realloc` for one more place, into a temporary pointer, and stop if it fails. With `contacts` at `NULL`, `realloc` behaves like `malloc`, so the first add needs no special case. `sizeof(struct Contact)` is the size of one contact, as `sizeof(int)` was for one `int`:

```c fragment
struct Contact *bigger = realloc(contacts, (count + 1) * sizeof(struct Contact));
if (bigger == NULL) {
    printf("Out of memory.\n");
    break;
}
contacts = bigger;
```

**Finding a name.** `find_contact` looks through the first `count` contacts, in order. Its header is:

```c fragment
int find_contact(struct Contact contacts[], int count, char name[]) {
```

`main` holds `contacts` as a pointer, and a pointer to the first contact can be passed where a function takes an array of contacts, as here. `find_contact` returns the place of the first contact with that name, or -1 when there is none. A place is where a contact sits in the list, counted from 0. Compare whole names with `strcmp`, as in the lesson on comparing text. `add`, `find` and `remove` all use `find_contact`.

**Copying text.** `snprintf(contacts[place].name, sizeof contacts[place].name, "%s", name);` copies `name` into the contact, cut to fit, as in the build-text-safely lesson.

**Moving a contact.** `contacts[i] = contacts[i + 1];` copies a whole struct, so the name and the number both move. `remove_contact` has this header:

```c fragment
void remove_contact(struct Contact contacts[], int count, int place) {
```

It takes the list, the number of contacts and the place of the one to remove. It moves each contact after that place one place up. It does not change `count`, so `main` takes 1 off `count` after the call.

**Naming.** `remove` is already a function in `<stdio.h>`, so the function that removes a contact is `remove_contact`.

## Your task

Keep the contacts as described above. Handle commands until `quit` or the end of the input. Any other word is skipped.

- `add name number` adds a contact at the end. If the name is already in the book, its number is replaced and the contact keeps its place, so each name is in the book once.
- `find name` prints `name number`, or `not found` when there is no such name.
- `remove name` removes that contact and keeps the others in their order. It prints nothing, or `not found` when the name is not there.
- `list` prints `name number` for each contact, in the order they were added, or `empty` when there are none.
- `quit` stops the program. Nothing after it is read.

Write `remove_contact` as a function. Before the program ends, free the memory. If a `realloc` fails, print `Out of memory.` and stop. A name and a number are each one word of up to 31 characters, so `555-0101` is one number.

For this input:

```text input
add Ana 555-0101
add Ben 555-0102
find Ana
remove Ana
find Ana
list
quit
```

print:

```text
Ana 555-0101
not found
Ben 555-0102
```
