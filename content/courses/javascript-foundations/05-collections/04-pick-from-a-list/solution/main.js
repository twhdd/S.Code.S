function passing(scores) {
  const result = [];
  for (const score of scores) {
    if (score >= 50) {
      result.push(score);
    }
  }
  return result;
}
