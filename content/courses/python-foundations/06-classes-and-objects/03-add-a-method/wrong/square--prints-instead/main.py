class Rectangle:
    def __init__(self, width, height):
        self.width = width
        self.height = height

    def area(self):
        return self.width * self.height

def area_of(width, height):
    value = Rectangle(width, height).area()
    if width != height:
        return value
    print(value)
