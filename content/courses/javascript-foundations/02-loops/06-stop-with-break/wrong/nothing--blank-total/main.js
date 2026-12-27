let total = "";
while (true) {
  const price = Number(input());
  if (price === 0) {
    break;
  }
  total = Number(total) + price;
}
console.log(`Total: ${total}`);
