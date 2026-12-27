function average(scores) {
  let total = 0;
  for (const score of scores) total += score;
  return total / scores.length;
}
