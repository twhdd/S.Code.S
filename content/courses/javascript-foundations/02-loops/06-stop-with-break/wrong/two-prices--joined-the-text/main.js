let total = 0;
while (true) {
  const price = input();
  if (price == 0) {
    break;
  }
  total += price;
}
console.log(`Total: ${total}`);
