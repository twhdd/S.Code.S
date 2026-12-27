---
slug: unit-converter
title: Unit converter
minutes: 45
kind: checkpoint
---
A converter is a set of small functions that build on each other.

**One function can call another.** The value that comes back can go straight into text:

```javascript
function double(number) {
  return number * 2;
}

function describeDouble(number) {
  return `${number} doubled is ${double(number)}`;
}
```

`describeDouble(4)` returns `"4 doubled is 8"`.

## Your task

Write four functions:

- `toFahrenheit(celsius)` returns the temperature in Fahrenheit: multiply by 9, divide by 5, then
  add 32.
- `toMiles(kilometres)` returns the distance in miles. Use 1.6 kilometres to a mile, so divide by
  `1.6`.
- `describeTemperature(celsius)` returns text such as `"100 C is 212 F"`. Build it with
  `toFahrenheit`.
- `convertAll(temperatures)` takes an array of Celsius temperatures and returns a new array of the
  same temperatures in Fahrenheit, in the same order.
