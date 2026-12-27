class Pet:
    def __init__(self, name, age):
        self.name = name
        self.age = age

def oldest(pairs):
    pets = []
    for name, age in pairs:
        pets.append(Pet(name, age))
    best = pets[0]
    for pet in pets:
        if pet.age > best.age:
            best = pet
    return pets[-1].name
