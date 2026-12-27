---
slug: set-up-an-object
title: Give each object its own values
minutes: 9
---
`__init__` is a special method that runs when an object is made. It stores values on `self`, and they
stay with that object. Such a value is called an **attribute**.

```python
class Cup:
    def __init__(self, drink, size):
        self.drink = drink
        self.size = size

mine = Cup("tea", 250)
print(mine.drink)
```

The values in `Cup("tea", 250)` arrive as `drink` and `size`. Note the two underscores on each side of
`__init__`.

## Your task

Make a class `Book` that stores a `title` and a number of `pages`. Create a book called `Emma` with `300`
pages, then print its title and its pages on two lines.
