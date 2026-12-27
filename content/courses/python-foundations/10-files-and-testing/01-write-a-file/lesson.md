---
slug: write-a-file
title: Save text in a file
minutes: 9
---
`open(name, "w")` opens a file for writing and empties it first. `open(name)` opens it for reading. `with`
closes the file when its block ends.

```python
with open("list.txt", "w") as file:
    file.write("milk\n")

with open("list.txt") as file:
    print(file.read())
```

`write` adds no line ending, so put `\n` in yourself. In this app the files live in your browser's memory,
not on your disk.

## Your task

The input is two lines. Write both to a file called `notes.txt`, then open the file, read it and print what
it holds.
