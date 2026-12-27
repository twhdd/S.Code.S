function later(value, ms) {
  return new Promise((done) => setTimeout(() => done(value), ms));
}

const first = await later(30, 60);
console.log(first);
const second = await later(12, 10);
console.log(second);
console.log(first + second);
