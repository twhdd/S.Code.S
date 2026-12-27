def temperature_label(degrees):
    if degrees < 10:
        return "cold"
    elif degrees <= 25:
        return "mild"
    else:
        return "hot"
