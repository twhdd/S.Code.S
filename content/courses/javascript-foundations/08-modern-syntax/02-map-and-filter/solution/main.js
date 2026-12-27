function evenSquares(numbers) {
  return numbers.filter((n) => n % 2 === 0).map((n) => n * n);
}
