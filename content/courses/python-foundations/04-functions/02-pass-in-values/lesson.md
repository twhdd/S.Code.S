---
slug: pass-in-values
title: Pass values into a function
minutes: 8
---
A parameter is a name in the brackets of `def`. Each call gives it a value:

```python
def cheer(team):
    print(f"Go, {team}!")

cheer("Owls")
cheer("Foxes")
```

This prints `Go, Owls!` and then `Go, Foxes!`.

`pass` does nothing. It holds the place of a body you have not written yet, so replace it with your
own lines.

## Your task

Write `greet(name)` so that it prints a greeting for that name. Call it with `"Ada"` and then with `"Lin"`:

```text
Hello, Ada!
Hello, Lin!
```
