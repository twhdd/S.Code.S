let total = 0;
let price = Number(input());
while (price !== 0) {
  total += price;
  price = Number(input());
}
console.log(`Total: ${total}`);
