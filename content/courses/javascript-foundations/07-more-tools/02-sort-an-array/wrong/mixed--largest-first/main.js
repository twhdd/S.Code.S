function inOrder(numbers) {
  numbers.sort((a, b) => b - a);
  return numbers;
}
