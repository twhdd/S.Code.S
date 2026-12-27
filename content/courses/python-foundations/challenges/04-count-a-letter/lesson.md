---
slug: count-a-letter
title: Count one letter
minutes: 7
---
A `for` loop can walk through text one letter at a time, and an `if` inside it decides which letters
to count. Start the count at `0` before the loop:

```python
def count_spaces(text):
    spaces = 0
    for character in text:
        if character == " ":
            spaces += 1
    return spaces
```

## Your task

Write `count_letter(word, letter)` so that it returns how many times `letter` appears in `word`.
Capital and small letters are different, so `"A"` does not match `"a"`.

`count_letter("banana", "n")` returns `2`. An empty word returns `0`.
