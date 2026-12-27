---
slug: read-a-line
title: Read a whole line
minutes: 7
---
`std::cin >> word` stops at the first space. To read a whole line, spaces and all, use
`std::getline`:

```cpp
std::string title;
std::getline(std::cin, title);
std::cout << "You chose " << title << "\n";
```

If the input is `The Long Road`, this prints `You chose The Long Road`.

## Your task

Read a person's full name and welcome them. If the input is `Ada Lovelace`, print:

```text
Welcome, Ada Lovelace!
```
