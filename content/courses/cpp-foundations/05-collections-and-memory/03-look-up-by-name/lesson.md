---
slug: look-up-by-name
title: Look things up by name
minutes: 10
---
A `std::map` pairs a **key** with a value. It needs `#include <map>`:

```cpp
std::map<std::string, int> ages = {{"Ana", 31}, {"Ben", 8}};
std::cout << ages["Ben"] << "\n";
```

This prints `8`. `ages.contains("Cy")` is `false`. Ask that first: reading `ages["Cy"]` would quietly
**add** Cy with the value `0`.

## Your task

A shop has `5` of `apple`, `0` of `pear` and `12` of `plum`. Read a fruit and print how many there
are. If the shop does not sell it, print `Not sold`.
