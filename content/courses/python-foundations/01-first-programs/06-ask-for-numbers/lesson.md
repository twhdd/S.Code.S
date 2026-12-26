---
slug: ask-for-numbers
title: Turn typed text into a number
minutes: 8
---
`input()` always gives you **text**, even when someone types digits. Python will not add a number
to text. `int()` turns the text into a whole number first:

```python
apples = int(input())
print(apples + 2)
```

## Your task

Read a person's age, and print how old they will be next year. If the input is `20`, print:

```text
21
```
