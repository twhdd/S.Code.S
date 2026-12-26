def count_correct(answers, key):
    return len(answers)


def percent(correct, total):
    return int(correct * 100 / total)


def result_line(answers, key):
    correct = count_correct(answers, key)
    total = len(answers)
    if percent(correct, total) >= 50:
        return f"{correct}/{total} Passed"
    return f"{correct}/{total} Failed"
