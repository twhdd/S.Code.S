function totalsByPerson(items) {
  const totals = {};
  for (const item of items) totals[item.person] = item.price;
  return totals;
}
