---
slug: biggest-number
title: Find the biggest number
minutes: 8
---
`scanf` gives back how many numbers it read, so `scanf("%d", &number) == 1` is true only while a number is read. A loop that uses it keeps going until the numbers run out.

A loop can keep the best value seen so far. Start with the first number, not with `0`, so a list of only negative numbers still gives the right answer. Then compare each later number with the best one.

## Your task

Read one or more whole numbers and print the largest. They can be negative. For `3 9 4`, print `9`.
