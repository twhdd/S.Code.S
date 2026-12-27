import random

low = int(input())
print(random.randint(7, 7))

fits = True
for turn in range(50):
    roll = random.randint(1, 6)
    if roll < 1 or roll > 6:
        fits = False
print(fits)
