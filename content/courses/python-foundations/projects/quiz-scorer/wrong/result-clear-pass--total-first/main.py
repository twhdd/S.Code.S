def count_correct(answers, key):
    correct = 0
    for position in range(len(answers)):
        if answers[position] == key[position]:
            correct += 1
    return correct


def percent(correct, total):
    return int(correct * 100 / total)


def result_line(answers, key):
    correct = count_correct(answers, key)
    total = len(answers)
    if percent(correct, total) >= 50:
        return f"{total}/{correct} Passed"
    return f"{total}/{correct} Failed"
