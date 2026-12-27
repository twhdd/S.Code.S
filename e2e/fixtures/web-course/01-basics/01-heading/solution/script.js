for (const name of ["apple", "pear"]) {
  const item = document.createElement("li");
  item.textContent = name;
  document.querySelector("ul").append(item);
}
