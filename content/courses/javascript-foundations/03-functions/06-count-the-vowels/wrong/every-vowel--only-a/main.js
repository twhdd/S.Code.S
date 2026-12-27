function countVowels(word) {
  let count = 0;
  for (const letter of word) {
    if (letter === "a") {
      count += 1;
    }
  }
  return count;
}
