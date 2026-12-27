def to_number(text):
    if text.lstrip("-").isdigit():
        return int(text)
    return 0
