---
slug: count-the-vowels
title: A loop inside a function
minutes: 10
---
A function can loop. Keep a count, then return it after the loop has finished:

```python
def count_spaces(text):
    spaces = 0
    for letter in text:
        if letter == " ":
            spaces += 1
    return spaces
```

`letter in "xyz"` is true when the letter is one of `x`, `y` or `z`.

## Your task

Write `count_vowels(word)` so that it returns how many of the letters are `a`, `e`, `i`, `o` or `u`.
The words are all lower case. `count_vowels("banana")` returns `3`.
