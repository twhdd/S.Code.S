function stepsToReach(goal) {
  let total = 0;
  let steps = 0;
  while (total <= goal) {
    total += 3;
    steps += 1;
  }
  return steps;
}
