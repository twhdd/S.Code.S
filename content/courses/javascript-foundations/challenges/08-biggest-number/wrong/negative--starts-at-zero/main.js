function biggest(numbers) {
  let best = 0;
  for (const number of numbers) {
    if (number > best) best = number;
  }
  return best;
}
