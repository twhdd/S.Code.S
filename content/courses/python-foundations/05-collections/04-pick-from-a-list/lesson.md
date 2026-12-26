---
slug: pick-from-a-list
title: Keep only what you want
minutes: 10
---
To pick values out of a list, start with an empty list and `append` the ones you want:

```python
long_words = []
for word in ["a", "maple", "of", "river"]:
    if len(word) > 3:
        long_words.append(word)
print(long_words)
```

This prints `['maple', 'river']`. `len` counts the letters of text too.

## Your task

A score of `50` or more is a pass. Write `passing(scores)` so that it returns a list of only the
passing scores, in the same order.
