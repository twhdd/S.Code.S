---
slug: parcel-sorter
title: Parcel sorter
minutes: 60
kind: final
---
A depot sorts parcels by weight into bands, then reports how many are in each band and which parcel is the heaviest.
This final project uses a class, a map and the loops and decisions from the earlier chapters.

**One idea to carry in.** A class can hold one parcel's data, and a method on the class can answer a question about it.
A `HashMap` keeps a count for each band, under a name such as `"light"`:

```java fragment
Map<String, Integer> bands = new HashMap<>();
bands.put("light", 0);
bands.put("light", bands.get("light") + 1);
```

A map gives no order when you look at its keys, so print the counts by asking for each band name in turn.

The starter uses `trim()`, which removes spaces from both ends of a `String`.

## Your task

The first line holds how many parcels there are (at least 1). Each of the next lines holds one parcel: an ID with no
spaces, then its weight in grams, separated by a space.

The bands are:

- `light`: under 1000 grams
- `medium`: 1000 to 4999 grams
- `heavy`: 5000 grams or more

Print four lines:

- `light: N`, the number of light parcels
- `medium: N`, the number of medium parcels
- `heavy: N`, the number of heavy parcels
- `Heaviest: ID`, the ID of the heaviest parcel. If two share the top weight, print the one that came first in the input.

For the input:

```text input
4
A1 300
B2 2500
C3 7000
D4 999
```

the output is:

```text
light: 2
medium: 1
heavy: 1
Heaviest: C3
```

Print nothing else.
