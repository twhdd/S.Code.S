---
slug: habit-tracker
title: Habit tracker
minutes: 60
kind: final
---
A habit tracker keeps a list of habits and the days on which each one was done. You can ask how long the current run
of days is for a habit. This final project brings the course together: input read until the end, a class, a dictionary,
sets, and the decisions and loops from earlier chapters.

**One idea to carry in.** A dictionary can look up a habit by its name, and a set keeps each day once, however many
times it is marked.

`HashSet<int>` is C#'s set. `Add` puts a number in it, and a number already there is not added twice. `Contains` asks whether a number is in it. A set has no order, so the streak code looks for the highest day with a loop.

## Your task

Write a class `Habit` that keeps one habit's marked days, with a method that marks a day and a method that works out
the streak. Keep the habits in a dictionary from name to `Habit`.

Read commands one line at a time until the input ends. Three commands exist:

- `add NAME` makes a habit called `NAME`. Adding a habit that already exists does nothing and prints nothing.
- `done NAME DAY` marks the whole-number day `DAY` as done for `NAME`. Marking the same day again changes nothing.
- `streak NAME` prints `Streak NAME: N`. N is the number of days in a row that are done, counting back from the highest
  day number marked for that habit. A habit with no days marked has a streak of 0.

If a `done` or `streak` command names a habit that was never added, print `Unknown habit: NAME` instead.

For the input below, print:

```text
Streak water: 3
Unknown habit: rest
```

with the input:

```text
add water
done water 1
done water 3
done water 2
streak water
done rest 1
```

The checks look only at what the program prints. They cannot tell whether you wrote a class or used a dictionary. Use them anyway. Print nothing except the output the commands ask for.
