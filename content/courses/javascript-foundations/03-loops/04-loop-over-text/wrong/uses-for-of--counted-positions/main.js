const word = input();
let count = 0;
for (let i = 0; i < word.length; i += 1) {
  if (word[i] === "e") {
    count += 1;
  }
}
console.log(count);
