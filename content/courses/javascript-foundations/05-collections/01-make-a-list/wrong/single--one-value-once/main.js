function ends(items) {
  return items.length === 1 ? [items[0]] : [items[0], items[items.length - 1]];
}
