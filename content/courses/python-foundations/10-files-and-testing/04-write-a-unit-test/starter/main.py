import unittest

def add(a, b):
    return a + b

# Write the TestAdd class here.
class TestAdd(unittest.TestCase):
    pass

suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestAdd)
result = unittest.TextTestRunner().run(suite)
print(result.wasSuccessful())
print(result.testsRun)
