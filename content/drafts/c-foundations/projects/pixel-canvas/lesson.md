---
slug: pixel-canvas
title: Pixel canvas
minutes: 60
kind: checkpoint
---
This program draws on a grid of characters. It reads the size of the canvas and then the drawing commands, and it prints the canvas once the commands are done.

**A grid in one array.** A canvas `width` cells wide and `height` cells tall can be kept in one array, one row after another. The cell in column `x` of row `y` is place `y * width + x`:

```c fragment
char cells[20 * 20];
cells[y * width + x] = '#';
```

`char cells[20 * 20]` has room for the largest canvas, which is 20 by 20.

**Reading a word.** `scanf("%7s", command)` reads one word of at most 7 characters into `char command[8]`. The 8 places hold the 7 characters and the end marker. A word ends at a space or a line break. Any characters after the 7th stay in the input and are read as the next word. `scanf` also gives back how many values it read: `== 1` is true when a word was read, and false at the end of the input. That stops the loop when `done` is missing:

```c fragment
while (scanf("%7s", command) == 1 && strcmp(command, "done") != 0) {
```

`command` is an array, so `scanf` takes its name with no `&`. It is the same as when you passed an array to a function in the pass-an-array lesson.

**A number that may be missing.** Set `x` and `y` to -1 before you read them. If the input stops early, the number stays -1, and the command does nothing:

```c fragment
x = -1;
y = -1;
scanf("%d %d", &x, &y);
```

**A loop inside a loop.** Put one `for` inside another, and the inside one finishes its whole run for every step the outside one takes. Printing a grid needs this: the inside `for` prints one row's cells, then the outside `for` starts the next row:

```c fragment
for (int row = 0; row < height; row++) {
    for (int column = 0; column < width; column++) {
        printf("%c", cells[row * width + column]);
    }
    printf("\n");
}
```

**Ending early.** `return 0;` ends `main` at once, so the lines after it do not run. When the size is wrong, the program prints its message and returns straight away.

## Your task

Read the width and the height, then read commands until `done`, and print the canvas. Columns and rows count from 0 at the top left.

- `set x y` fills the cell in column `x` of row `y`.
- `line y` fills every cell of row `y`.

Any other word is skipped. A command that names a cell or a row outside the canvas does nothing, and the program carries on. If the width or the height is not from 1 to 20, print `Size must be 1 to 20.` and stop. Otherwise start with every cell `.`.

Write two functions above `main`. `fill_row` takes the cells, the width and a row `y`, and fills that row with `#`. `print_canvas` takes the cells, the width and the height, and prints every row on its own line. `main` reads the commands and calls both functions.

For this input:

```text input
4 3
set 0 0
set 3 1
line 2
done
```

print:

```text
#...
...#
####
```
