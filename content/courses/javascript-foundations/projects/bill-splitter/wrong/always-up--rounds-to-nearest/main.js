function sharePerPerson(total, people) {
  if (people === 0) return 0;
  return Math.round(total / people);
}
