function leaderAndRest(first, second) {
  const [leader, ...rest] = first.concat(second);
  return { leader, rest };
}
