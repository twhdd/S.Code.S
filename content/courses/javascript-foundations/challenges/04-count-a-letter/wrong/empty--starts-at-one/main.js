function countLetter(word, letter) {
  let count = word.length ? 0 : 1;
  for (const character of word) {
    if (character === letter) count += 1;
  }
  return count;
}
