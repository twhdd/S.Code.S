---
slug: stop-with-break
title: Leave a loop when you are done
minutes: 10
---
`while True` loops until you leave it. `break` leaves the loop at once:

```python
while True:
    word = input()
    if word == "stop":
        break
    print(f"You said {word}")
```

## Your task

Read whole numbers, one at a time, until the number is `0`. Then print the total of the numbers.
If the inputs are `3`, `4` and `0`:

```text
7
```
