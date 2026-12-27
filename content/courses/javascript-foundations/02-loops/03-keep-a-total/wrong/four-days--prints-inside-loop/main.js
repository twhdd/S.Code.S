const days = Number(input());
let coins = 0;
for (let day = 1; day <= days; day += 1) {
  coins += day;
  console.log(coins);
}
