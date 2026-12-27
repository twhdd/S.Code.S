function later(value, ms) {
  return new Promise((done) => setTimeout(() => done(value), ms));
}
let total = 0;
const show = (value) => {
  console.log(value);
  total += value;
};
await Promise.all([later(30, 60).then(show), later(12, 10).then(show)]);
console.log(total);
