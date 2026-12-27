class Pet:
    def __init__(self, name, age):
        self.name = name
        self.age = age

def oldest(pairs):
    pets = list(map(lambda p: Pet(p[0], p[1]), pairs))
    return max(pets, key=lambda p: p.age).name
