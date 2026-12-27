def forms(name):
    clean = name.replace(" ", "")
    return [clean.lower(), clean.upper()]
