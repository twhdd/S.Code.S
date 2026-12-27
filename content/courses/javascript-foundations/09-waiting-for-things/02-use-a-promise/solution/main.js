function wait(ms) {
  return new Promise((done) => setTimeout(done, ms));
}

console.log("boiling");
wait(50).then(() => {
  console.log("tea is ready");
});
console.log("fetch a cup");
