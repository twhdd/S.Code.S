function forms(name) {
  const clean = name.replaceAll(" ", "");
  return [clean.toLowerCase(), clean.toUpperCase()];
}
