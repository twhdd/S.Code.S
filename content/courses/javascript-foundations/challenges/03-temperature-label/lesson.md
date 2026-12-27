---
slug: temperature-label
title: Name the temperature
minutes: 8
---
`else if` asks the next question only when the ones above were `false`, and the first `true` one
wins.

## Your task

Complete `temperatureLabel` so that it returns:

- `"cold"` for a value below 10
- `"mild"` for 10 or more, but below 25
- `"hot"` for 25 and above

`temperatureLabel(12)` returns `"mild"`.
