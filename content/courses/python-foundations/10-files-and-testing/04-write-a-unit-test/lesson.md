---
slug: write-a-unit-test
title: Test your code with code
minutes: 9
---
A **unit test** checks one small piece of a program. With `unittest`, you write a class that builds on
`unittest.TestCase`. Each method whose name starts with `test_` is one test, and `self.assertEqual(a, b)`
fails it when the two differ.

```python
import unittest

def double(n):
    return n * 2

class TestDouble(unittest.TestCase):
    def test_four(self):
        self.assertEqual(double(4), 8)

suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestDouble)
unittest.TextTestRunner().run(suite)
```

The last two lines collect the tests and run them. The report appears with the error output.

## Your task

Write a class `TestAdd` with two tests for `add`, both passing. The starter code runs them and prints whether
they passed and how many there were.
