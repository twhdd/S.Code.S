function evenSquares(numbers) {
  const result = numbers.filter((n) => n % 2 === 0).map((n) => n * n);
  return result.length ? result : null;
}
