function average(scores) {
  if (scores.length === 0) return 0;
  return (scores[0] + scores[scores.length - 1]) / 2;
}
