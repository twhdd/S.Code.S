---
slug: steps-to-reach
title: Steps to reach a distance
minutes: 10
---
Integer division drops the remainder, so `10 / 3` is `3`. To round up instead, add one less than the divisor before you
divide: `(distance + 2) / 3` rounds a distance up to the next whole number of steps.

## Your task

Read one whole number, a distance in metres. Each step covers 3 metres, and a part step still counts as a step. Print
`Steps: N`, the number of steps needed to reach the distance.

For the input `10`, the output is:

```text
Steps: 4
```

Print nothing else.
