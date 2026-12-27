function stockCount(stock, item) {
  if (item in stock) {
    return stock[item];
  }
  return 0;
}
