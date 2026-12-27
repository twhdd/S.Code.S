function countLetter(word, letter) {
  let count = 0;
  for (const character of word) {
    if (character === letter) {
      count += 1;
    }
  }
  return count;
}
