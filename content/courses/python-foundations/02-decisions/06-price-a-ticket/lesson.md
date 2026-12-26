---
slug: price-a-ticket
title: Put a price on a ticket
minutes: 10
---
`or` is `True` when **at least one** of two questions is:

```python
day = input()
if day == "Saturday" or day == "Sunday":
    print("Weekend")
```

Now combine what you know.

## Your task

A museum charges by age. Read an age and print the price:

- under 5: `0`
- under 16, **or** 65 and over: `5`
- everyone else: `9`

If the input is `70`:

```text
5
```
