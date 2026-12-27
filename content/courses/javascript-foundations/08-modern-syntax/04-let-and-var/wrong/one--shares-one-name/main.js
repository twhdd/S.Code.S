function turnNumbers(count) {
  const turns = [];
  let turn;
  for (turn = 1; turn <= count; turn++) {
    turns.push(() => turn);
  }
  return turns.map((read) => read());
}
