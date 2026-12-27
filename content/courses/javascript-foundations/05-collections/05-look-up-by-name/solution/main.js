function restock(stock, item, amount) {
  if (item in stock) {
    stock[item] += amount;
  } else {
    stock[item] = amount;
  }
  return stock;
}
