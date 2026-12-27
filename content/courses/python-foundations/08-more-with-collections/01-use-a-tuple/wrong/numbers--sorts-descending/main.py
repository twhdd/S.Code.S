def swap(pair):
    first, second = pair
    if isinstance(first, str):
        return [second, first]
    return [first, second]
