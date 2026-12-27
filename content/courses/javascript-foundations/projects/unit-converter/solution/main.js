function toFahrenheit(celsius) {
  return celsius * 9 / 5 + 32;
}

function toMiles(kilometres) {
  return kilometres / 1.6;
}

function describeTemperature(celsius) {
  return `${celsius} C is ${toFahrenheit(celsius)} F`;
}

function convertAll(temperatures) {
  const result = [];
  for (const celsius of temperatures) {
    result.push(toFahrenheit(celsius));
  }
  return result;
}
