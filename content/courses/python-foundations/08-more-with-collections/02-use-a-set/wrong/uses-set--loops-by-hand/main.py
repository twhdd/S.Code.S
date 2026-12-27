words = input().split()
seen = []
for word in words:
    if word not in seen:
        seen.append(word)
print(len(seen))
