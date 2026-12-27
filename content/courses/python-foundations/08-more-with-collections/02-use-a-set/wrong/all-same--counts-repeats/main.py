words = input().split()
print(len(words) - 1 if len(set(words)) > 1 else len(words))
