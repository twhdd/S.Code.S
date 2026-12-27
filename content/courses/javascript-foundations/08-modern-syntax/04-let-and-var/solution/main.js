function turnNumbers(count) {
  const turns = [];
  for (let turn = 1; turn <= count; turn++) {
    turns.push(() => turn);
  }
  return turns.map((read) => read());
}
