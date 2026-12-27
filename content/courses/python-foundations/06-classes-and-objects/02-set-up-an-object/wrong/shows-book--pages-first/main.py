class Book:
    def __init__(self, title, pages):
        self.title = title
        self.pages = pages

novel = Book("Emma", 300)
print(novel.pages)
print(novel.title)
