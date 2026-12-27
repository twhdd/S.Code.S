def steps_to_reach(goal):
    total = 0
    steps = 0
    while total + 3 < goal:
        total += 3
        steps += 1
    return steps
