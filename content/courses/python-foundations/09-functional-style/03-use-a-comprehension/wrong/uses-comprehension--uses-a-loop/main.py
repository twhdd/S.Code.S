def long_shouts(words):
    result = []
    for word in words:
        if len(word) > 3:
            result.append(word.upper())
    return result
