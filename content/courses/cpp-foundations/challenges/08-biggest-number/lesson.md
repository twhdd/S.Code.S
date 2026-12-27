---
slug: biggest-number
title: Find the biggest number
minutes: 8
---
`while (std::cin >> number)` keeps reading until there are no more numbers. A loop can keep the best
value seen so far: start with the first value, then compare each value with it.

## Your task

Read one or more whole numbers and print the largest. They can be negative. For `3 9 4`, print `9`.
