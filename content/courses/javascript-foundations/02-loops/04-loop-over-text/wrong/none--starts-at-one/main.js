const word = input();
let count = 1;
for (const letter of word) {
  if (letter === "e") {
    count += 1;
  }
}
console.log(count);
