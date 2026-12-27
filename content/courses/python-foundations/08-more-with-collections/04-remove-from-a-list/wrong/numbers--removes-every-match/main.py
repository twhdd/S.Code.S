def tidy(items, unwanted):
    kept = [item for item in items if item != unwanted]
    kept.pop()
    return kept
