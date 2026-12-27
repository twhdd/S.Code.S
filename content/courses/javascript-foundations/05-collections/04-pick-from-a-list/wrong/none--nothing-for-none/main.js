function passing(scores) {
  const result = [];
  for (const score of scores) {
    if (score >= 50) result.push(score);
  }
  if (result.length > 0) return result;
}
