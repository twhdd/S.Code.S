function oldest(pets) {
  let best = pets[0];
  for (const pet of pets) {
    if (pet.age > best.age) {
      best = pet;
    }
  }
  return pets[pets.length - 1].name;
}
