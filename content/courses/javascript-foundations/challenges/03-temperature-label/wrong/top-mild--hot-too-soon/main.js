function temperatureLabel(degrees) {
  if (degrees < 10) return "cold";
  if (degrees >= 24) return "hot";
  return "mild";
}
