def average(scores):
    if len(scores) == 0:
        return 0
    total = 0
    for score in scores:
        total += score
    return total / len(scores)
