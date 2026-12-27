function leaderAndRest(first, second) {
  const all = [...first, ...second];
  return { leader: all[0], rest: all.slice(1) };
}
