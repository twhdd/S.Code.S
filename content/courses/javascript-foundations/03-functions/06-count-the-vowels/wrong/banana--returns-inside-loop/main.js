function countVowels(word) {
  let count = 0;
  for (const letter of word) {
    if ("aeiou".includes(letter)) {
      count += 1;
    }
    return count;
  }
}
