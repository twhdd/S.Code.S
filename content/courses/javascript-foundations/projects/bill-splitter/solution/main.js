function billTotal(items) {
  let total = 0;
  for (const item of items) {
    total += item.price;
  }
  return total;
}

function withTip(total, percent = 10) {
  return total + total * percent / 100;
}

function sharePerPerson(total, people) {
  if (people === 0) {
    return 0;
  }
  return Math.ceil(total / people);
}

function totalsByPerson(items) {
  const totals = {};
  for (const item of items) {
    if (item.person in totals) {
      totals[item.person] += item.price;
    } else {
      totals[item.person] = item.price;
    }
  }
  return totals;
}
