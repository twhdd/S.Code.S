---
slug: hand-over-ownership
title: Hand over ownership
minutes: 12
---
Sometimes a program asks for memory while it runs. A `std::unique_ptr` **owns** such a value and frees
it for you when the owner is done. It needs `#include <memory>`:

```cpp
std::unique_ptr<int> ticket = std::make_unique<int>(7);
std::cout << *ticket << "\n";
```

This prints `7`. Only one owner is allowed, so it cannot be copied. It can be **moved** with
`std::move` (from `<utility>`), which leaves the old owner empty:

```cpp
std::unique_ptr<int> holder = std::move(ticket);
// ticket is now empty: !ticket is true. Do not follow it.
```

## Your task

Read one word. Make a `std::unique_ptr<std::string>` called `first` that owns it, then move it to one
called `second`. If `first` is empty, print `First: empty`. Then print the word through `second`. For
the input `lamp`, print:

```text
First: empty
Second: lamp
```
