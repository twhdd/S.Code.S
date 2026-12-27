## Printing and reading

```python
print("Hello")          # show text
name = input()          # read one line of text
age = int(input())      # read a whole number
```

## Names and sums

```python
price = 4
total = price * 3       # + - * /
total += 1              # add to what is there (-= takes away)
left = 7 % 2            # 1, the remainder
half = 7 / 2            # 3.5, always a decimal
whole = int(3.5)        # 3, the decimal part is removed
size = float("2.5")     # a number with a decimal point
print(f"{size:.2f}")    # two places: 2.50
```

## Text

```python
name = "Sam"
print(f"Hi, {name}!")   # put a value into text
print(len(name))        # 3
```

## Comparing

```python
a == b    a != b        # same, different
a > b     a >= b        # more, at least
a < b     a <= b        # less, at most
x > 0 and x < 10        # both must be true
x == 1 or x == 2        # either may be true
```

## Decisions

```python
if score >= 90:
    print("gold")
elif score >= 50:
    print("silver")
else:
    print("try again")
```

## Loops

```python
for number in range(1, 4):   # 1, 2, 3
    print(number)

for letter in "cat":
    print(letter)

while count < 3:
    count += 1

for number in range(10):
    if number == 3:
        break                # leave a loop early
```

## Functions

```python
def area(width, height=1):   # height is 1 unless given
    return width * height

size = area(3, 4)
```

## Lists

```python
colours = ["red", "green"]
colours[0]                   # first
colours[-1]                  # last
colours.append("blue")       # add to the end
for colour in colours:
    print(colour)
```

## Dictionaries

```python
ages = {"Ana": 12, "Ben": 30}
ages["Ana"]                  # look up by name
ages["Cy"] = 7               # add or change
"Ben" in ages                # True
for name, age in ages.items():
    print(name, age)
```

## Classes

```python
# a comment
squared = 5 ** 2        # 25

class Book:
    def __init__(self, title):
        self.title = title          # an attribute

    def shout(self):                # a method
        return self.title.upper()

print(Book("Emma").shout())
```

## Modules

```python
import math
from datetime import date

math.sqrt(16)                    # 4.0
import random
random.randint(1, 6)             # 1 to 6
```

## Tuples, sets and slices

```python
x, y = (3, 8)                    # unpack
unique = set([1, 1, 2])          # {1, 2}
items.sort()                     # changes the list
items.remove("a")                # first match
items.pop()                      # last item
items[:3], items[-2:]            # first three, last two
"  Hi ".strip().lower()          # "hi"
```

## Functional style

```python
sorted(names, key=lambda n: len(n))
list(map(len, words))
list(filter(lambda n: n % 2 == 0, numbers))
[w.upper() for w in words if len(w) > 3]
```

## Files and testing

```python
with open("notes.txt", "w") as file:    # "w" empties it first
    file.write("hi\n")
with open("notes.txt") as file:
    for line in file:
        print(line, end="")

assert len(numbers) > 0, "need a number"

class TestAdd(unittest.TestCase):
    def test_two(self):
        self.assertEqual(add(1, 1), 2)

try:
    number = int(text)
except ValueError:      # runs only if int() failed
    number = 0
```
