def even_squares(numbers):
    return list(map(lambda n: n * n, [n for n in numbers if n % 2 == 0]))
