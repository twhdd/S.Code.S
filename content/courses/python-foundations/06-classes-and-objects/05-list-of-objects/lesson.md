---
slug: list-of-objects
title: Keep many objects in a list
minutes: 9
---
Objects can go in a list, like any other value. A loop can then look at each one's attributes.

```python
class Song:
    def __init__(self, title, seconds):
        self.title = title
        self.seconds = seconds

songs = [Song("Rain", 190), Song("Sand", 150)]
for song in songs:
    print(song.title)
```

A loop can also unpack pairs: `for title, seconds in [["Rain", 190]]:` gives both values at once.

## Your task

`oldest` receives pairs such as `[["Bo", 3], ["Mim", 7]]`. Make a `Pet` for each pair and return the
**name** of the oldest one. Find it with a `for` loop. The list is never empty.
