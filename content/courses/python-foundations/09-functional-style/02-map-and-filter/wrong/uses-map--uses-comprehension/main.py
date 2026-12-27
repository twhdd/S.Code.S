def even_squares(numbers):
    return [n * n for n in filter(lambda n: n % 2 == 0, numbers)]
