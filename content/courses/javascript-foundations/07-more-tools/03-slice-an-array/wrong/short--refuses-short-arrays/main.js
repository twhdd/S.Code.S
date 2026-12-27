function ends(items) {
  if (items.length < 3) return [];
  return [items.slice(0, 3), items.slice(-2)];
}
