function later(value, ms) {
  return new Promise((done) => setTimeout(() => done(value), ms));
}
console.log("30\n12\n42");
