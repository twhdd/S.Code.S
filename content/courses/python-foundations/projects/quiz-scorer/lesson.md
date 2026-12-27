---
slug: quiz-scorer
title: Quiz scorer
minutes: 45
kind: checkpoint
---
Two ideas come first, shown on something other than quizzes.

**Walking two lists by position.** When two lists have the same length, `range(len(...))` gives
every position in turn, and you can look up that position in each list:

```python
names = ["Ana", "Ben", "Cy"]
ages = [12, 30, 7]
for position in range(len(names)):
    print(f"{names[position]} is {ages[position]}")
```

This prints `Ana is 12`, `Ben is 30` and `Cy is 7`, one line each.

**Dividing, then `int()`.** `/` always gives a decimal number. `int()` removes the part after the
point, so it rounds down:

```python
slices = 10 / 4
print(slices)
print(int(slices))
```

This prints `2.5` and then `2`.

## Your task

A quiz has an answer key and a list of answers. Both lists are the same length, and there is at
least one question. Write three functions:

- `count_correct(answers, key)` returns how many answers match the key at the same position. Answers
  match only when the text is exactly the same, so `"Paris"` does not match `"paris"`.
- `percent(correct, total)` returns the whole percentage, rounded down with `int()`. `percent(2, 3)`
  returns `66`,
  and `percent(29, 100)` returns `29`. Multiply by 100 before you divide: `29 / 100 * 100` gives a
  number just under 29, which `int()` would cut to 28.
- `result_line(answers, key)` returns the correct count, a slash, the total, and then `Passed` when
  the percentage is 50 or more, or `Failed` when it is lower. `result_line(["a", "b", "c", "d"],
  ["a", "b", "c", "x"])` returns `"3/4 Passed"`. Build it from the other two functions.
