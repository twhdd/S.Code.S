---
slug: read-input
title: Listen to the person using the site
minutes: 7
---
`input()` reads one line of text that someone has typed, and gives you that text. Store it in a
name:

```javascript
const food = input();
console.log(`Lunch today: ${food}`);
```

On this site, `input()` is how your program reads what is typed in the **input box**. Type the line
into the input box before you press Run. Leave the brackets of `input()` empty.

`input()` always gives you text, even when the line holds digits.

## Your task

Read a name, then print a welcome for that person. If the input is `Priya`, print:

```text
Welcome, Priya!
```

Your program must work for any name, including a name with a space in it, such as `Mary Jane`.
