function turnNumbers(count) {
  const turns = [];
  for (let turn = 0; turn < count; turn++) {
    turns.push(() => turn);
  }
  return turns.map((read) => read());
}
