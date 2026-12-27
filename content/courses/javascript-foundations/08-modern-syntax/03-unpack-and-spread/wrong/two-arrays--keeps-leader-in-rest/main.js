function leaderAndRest(first, second) {
  const [leader, ...rest] = [...first, ...second];
  return { leader, rest: [leader, ...rest] };
}
