numbers = []
for part in input().split():
    numbers.append(int(part))

numbers.sort(reverse=True)
for number in numbers:
    print(number)
print(numbers[-1])
