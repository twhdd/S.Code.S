def running_low(stock):
    low = []
    for name, count in stock.items():
        if count <= 5:
            low.append(name)
    return low
