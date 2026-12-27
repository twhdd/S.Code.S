const temperature = Number(input());
if (temperature >= 25) {
  console.log("Hot");
} else if (temperature >= 10) {
  console.log("Mild");
} else {
  console.log("Cold");
}
