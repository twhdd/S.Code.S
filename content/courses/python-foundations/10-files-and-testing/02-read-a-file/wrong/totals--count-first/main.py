with open("scores.txt", "w") as file:
    file.write("12\n7\n20\n")

total = 0
count = 0
with open("scores.txt") as file:
    for line in file:
        total += int(line)
        count += 1
print(count)
print(total)
