def long_shouts(words):
    return [word.upper() for word in words if len(word) >= 3]
