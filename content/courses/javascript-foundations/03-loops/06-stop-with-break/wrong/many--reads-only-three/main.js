let total = 0;
for (let turn = 0; turn < 3; turn += 1) {
  const price = Number(input());
  if (price === 0) {
    break;
  }
  total += price;
}
console.log(`Total: ${total}`);
