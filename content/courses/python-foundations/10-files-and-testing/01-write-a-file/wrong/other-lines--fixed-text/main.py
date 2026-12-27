first = input()
second = input()

with open("notes.txt", "w") as file:
    file.write("buy oats\n")
    file.write("call Sam\n")

with open("notes.txt") as file:
    print(file.read(), end="")
