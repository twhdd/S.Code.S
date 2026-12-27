let fits = true;
for (let turn = 0; turn < 100; turn++) {
  const roll = Math.floor(Math.random() * 6) + 1;
  if (roll < 1 || roll > 6 || !Number.isInteger(roll)) {
    fits = false;
  }
}
console.log(fits);
