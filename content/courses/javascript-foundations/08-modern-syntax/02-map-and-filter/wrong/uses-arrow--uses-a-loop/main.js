function evenSquares(numbers) {
  const result = [];
  for (const n of numbers) if (n % 2 === 0) result.push(n * n);
  return result;
}
