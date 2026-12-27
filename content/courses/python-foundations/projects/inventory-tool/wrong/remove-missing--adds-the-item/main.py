def add_stock(stock, item, amount):
    if item in stock:
        stock[item] += amount
    else:
        stock[item] = amount
    return stock


def remove_stock(stock, item, amount):
    if item not in stock:
        stock[item] = 0
        return stock
    if stock[item] > amount:
        stock[item] -= amount
    else:
        stock[item] = 0
    return stock


def low_items(stock, limit):
    names = []
    for name, count in stock.items():
        if count < limit:
            names.append(name)
    return names


def total_count(stock):
    total = 0
    for name, count in stock.items():
        total += count
    return total
