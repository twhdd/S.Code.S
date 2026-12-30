---
slug: stock-count
title: Check a count before you read it
minutes: 6
---
The shop's stock is an array of structs, and each struct holds a name and a count. Compare each name with the item using `strcmp`, which gives `0` when two texts are the same. Take a count only from the place where its name matched.

Set the answer to `0` before you search, so an item the shop does not have prints `0`.

## Your task

A shop has `4` of `apple` and `7` of `kiwi`. The list is already in the starter. Read an item and print its count, or `0` when the shop does not have it.
