---
slug: define-a-class
title: Make your own kind of thing
minutes: 9
---
A **class** describes a kind of thing. An **object** is one thing made from that description. A function
written inside a class is a **method**, and every object of the class can use it.

```python
class Lamp:
    def switch_on(self):
        print("light")

desk = Lamp()
desk.switch_on()
```

`Lamp()` makes a new object. Every method has `self` as its first parameter: it stands for the object
the method was called on.

## Your task

Make a class called `Robot` with a method `status` that prints `ready`. Create a robot and call the method.
