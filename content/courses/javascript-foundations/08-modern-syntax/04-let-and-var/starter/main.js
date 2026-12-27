function turnNumbers(count) {
  const turns = [];
  for (var turn = 1; turn <= count; turn++) {
    turns.push(() => turn);
  }
  return turns.map((read) => read());
}
