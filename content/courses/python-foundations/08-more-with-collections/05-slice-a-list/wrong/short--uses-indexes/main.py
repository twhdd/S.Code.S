def ends(items):
    if len(items) < 3:
        return []
    return [items[:3], items[-2:]]
