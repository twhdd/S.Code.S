---
slug: run-code-if
title: Do something only sometimes
minutes: 7
---
`if` runs some lines only when a question is `True`. End the line with a colon, and **indent** the
lines that belong to it by four spaces:

```python
rain = int(input())
if rain > 0:
    print("Take a coat")
print("Off we go")
```

The last line is not indented, so it always runs.

## Your task

Read a temperature. If it is above 30, print `Too hot`. Whatever it is, then print `Done`.
If the input is `35`:

```text
Too hot
Done
```
