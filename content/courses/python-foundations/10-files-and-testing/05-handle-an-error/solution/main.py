def to_number(text):
    try:
        return int(text)
    except ValueError:
        return 0
