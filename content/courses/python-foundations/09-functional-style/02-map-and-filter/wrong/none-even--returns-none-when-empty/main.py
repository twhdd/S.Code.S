def even_squares(numbers):
    evens = filter(lambda n: n % 2 == 0, numbers)
    return list(map(lambda n: n * n, evens)) or None
