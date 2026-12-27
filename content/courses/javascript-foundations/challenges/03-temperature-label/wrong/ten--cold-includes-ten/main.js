function temperatureLabel(degrees) {
  if (degrees <= 10) return "cold";
  if (degrees >= 25) return "hot";
  return "mild";
}
