---
slug: combine-conditions
title: Ask two things at once
minutes: 8
---
`and` is `True` only when **both** questions are. You can compare text with `==` too:

```python
day = input()
hour = int(input())
if day == "Saturday" and hour < 12:
    print("Market is open")
else:
    print("Market is shut")
```

## Your task

Read an age, then `yes` or `no` for whether the person has a ticket. Print `Come in` if they are
at least 12 **and** have a ticket. Otherwise print `Not today`. For `15` and `yes`:

```text
Come in
```
