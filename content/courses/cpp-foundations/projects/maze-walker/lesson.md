---
slug: maze-walker
title: Maze walker
minutes: 75
kind: final
---
Your last program moves a walker through a maze, one letter at a time.

**One idea to carry in.** A vector of strings is a grid. `grid[row][column]` is one character:

```cpp
std::vector<std::string> grid = {"ab", "cd"};
std::cout << grid[1][0] << "\n";   // c
```

Check that a row and a column are inside the grid **before** you read them. C++ does not always report
a position that does not exist.

## Your task

The input holds, in this order:

1. the number of rows and the number of columns
2. one word for each row, where `.` is open and `#` is a wall
3. one word of moves: `U` up, `D` down, `L` left, `R` right

The walker starts at the top left, and the exit is the bottom right. Both are open. Make the moves in
order. A move into a wall or off the maze is a **bump**: count it and stay where you are. Once the
walker is on the exit, ignore the moves that are left.

Print where the walker ends (row then column, counted from 0), the number of bumps, and `Escaped` or
`Still inside`. For this input:

```text
2 3
..#
#..
RRDR
```

print:

```text
Position: 1 2
Bumps: 1
Escaped
```
