first = input()
second = input()

with open("notes.txt", "w") as file:
    file.write(first + "\n")
    file.write(second + "\n")

with open("notes.txt") as file:
    print(file.read(), end="")
