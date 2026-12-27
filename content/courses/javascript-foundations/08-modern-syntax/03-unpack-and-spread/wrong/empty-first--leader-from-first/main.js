function leaderAndRest(first, second) {
  const [leader = "", ...others] = first;
  const rest = [...others, ...second];
  return { leader, rest };
}
