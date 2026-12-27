function temperatureLabel(degrees) {
  if (degrees < 10) {
    return "cold";
  } else if (degrees < 25) {
    return "mild";
  }
  return "hot";
}
