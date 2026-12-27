---
slug: choose-with-else-if
title: Choose between several
minutes: 9
---
`else if` adds more questions to an `if`. They are asked from the top, and only the first true one
runs. The last `else` catches everything else:

```cpp
int score = 72;
if (score >= 90) {
    std::cout << "Gold\n";
} else if (score >= 60) {
    std::cout << "Silver\n";
} else {
    std::cout << "Bronze\n";
}
```

This prints `Silver`.

## Your task

A museum sets its price by age. Read an age and print one line:

| Age | Print |
|---|---|
| under 5 | `Free` |
| 5 to 17 | `Child: 6` |
| 18 to 64 | `Adult: 12` |
| 65 or over | `Senior: 8` |
