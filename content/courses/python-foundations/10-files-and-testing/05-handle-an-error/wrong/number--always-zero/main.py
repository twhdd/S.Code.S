def to_number(text):
    try:
        int(text)
    except ValueError:
        pass
    return 0
