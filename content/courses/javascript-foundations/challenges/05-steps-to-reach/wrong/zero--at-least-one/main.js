function stepsToReach(goal) {
  let total = 0;
  let steps = 0;
  do {
    total += 3;
    steps += 1;
  } while (total < goal);
  return steps;
}
