---
slug: read-a-line
title: Read a whole line
minutes: 8
---
`scanf("%s")` stops at the first space, so it cannot read a whole name. To read a whole line, use `fgets`. It takes the array to store the text in, the most characters it may store, and `stdin`, the input box:

```c fragment
char name[16] = "";
fgets(name, sizeof name, stdin);
```

`char name[16]` is an array that holds 16 characters, counting the end marker that C puts after the text. `fgets` stores at most 15 characters, so a longer line is cut short and the rest is left out.

`fgets` keeps the line break that the learner typed at the end of the line. Find where it is with `strcspn` from `<string.h>`, then replace it with the end marker:

```c fragment
name[strcspn(name, "\n")] = '\0';
```

To print text held in an array, use `%s` in `printf`:

```c fragment
printf("Hello, %s!\n", name);
```

If the input is `Ada`, this prints `Hello, Ada!` once the line break is removed.

## Your task

Read a name and print `Hello, ` followed by the name and `!`, all on one line. If the input is `Max`, print:

```text
Hello, Max!
```

Store the name in `char name[16]`. The longest name it can hold is 15 characters; a longer one is cut short.
