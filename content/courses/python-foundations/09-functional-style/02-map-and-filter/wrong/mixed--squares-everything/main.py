def even_squares(numbers):
    evens = filter(lambda n: True, numbers)
    return list(map(lambda n: n * n, evens))
