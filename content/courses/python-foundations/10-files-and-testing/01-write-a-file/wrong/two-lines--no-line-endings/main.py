first = input()
second = input()

with open("notes.txt", "w") as file:
    file.write(first)
    file.write(second)

with open("notes.txt") as file:
    print(file.read(), end="")
