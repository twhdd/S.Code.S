function countLetter(word, letter) {
  let count = 0;
  for (const character of word.toLowerCase()) {
    if (character === letter) count += 1;
  }
  return count;
}
