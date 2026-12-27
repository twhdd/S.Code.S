function trim(items) {
  items.pop();
  items.shift();
  items.splice(1, 1);
  return items;
}
