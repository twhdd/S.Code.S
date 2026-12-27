function countVowels(word) {
  let count = 1;
  for (const letter of word) {
    if ("aeiou".includes(letter)) {
      count += 1;
    }
  }
  return count;
}
