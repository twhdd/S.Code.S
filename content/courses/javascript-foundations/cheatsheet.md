## Printing and reading

```javascript
console.log("Hello");           // show text
const name = input();           // read one line of text
const age = Number(input());    // read a number
```

## Names and sums

```javascript
const price = 4;                // a name that stays the same
let total = price * 3;          // + - * /
total += 1;                     // add to what is there (-= takes away)
7 / 2;                          // 3.5
Math.ceil(3.2);                 // 4, rounded up
```

## Text

```javascript
const name = "Sam";
console.log(`Hi, ${name}!`);    // put a value into text
name.length;                    // 3
for (const letter of name) {
  console.log(letter);
}
```

## Comparing

```javascript
a === b    a !== b              // same, different
a > b      a >= b               // more, at least
a < b      a <= b               // less, at most
x > 0 && x < 10                 // both must be true
x === 1 || x === 2              // either may be true
```

## Decisions

```javascript
if (score >= 90) {
  console.log("gold");
} else if (score >= 50) {
  console.log("silver");
} else {
  console.log("try again");
}
```

## Loops

```javascript
for (let turn = 1; turn <= 3; turn += 1) {   // 1, 2, 3
  console.log(turn);
}

while (count < 3) {
  count += 1;
}

while (true) {
  break;                        // leave a loop early
}
```

## Functions

```javascript
function area(width, height = 1) {   // height is 1 unless given
  return width * height;
}

const size = area(3, 4);
```

## Arrays

```javascript
const colours = ["red", "green"];
colours[0];                     // first
colours[colours.length - 1];    // last
colours.push("blue");           // add to the end
for (const colour of colours) {
  console.log(colour);
}
```

## Objects

```javascript
const ages = { Ana: 12, Ben: 30 };
ages["Ana"];                    // look up by name
ages.Ana;                       // the same, with a dot
ages["Cy"] = 7;                 // add or change
"Ben" in ages;                  // true
ages["Zoe"] === undefined;       // true, there is no such name
```

## Objects and classes

```js
// a comment
const squared = 5 ** 2;   // 25
const left = 7 % 3;       // 1, the remainder

class Book {
  constructor(title) {
    this.title = title;   // a property
  }

  shout() {               // a method
    return this.title.toUpperCase();
  }
}

console.log(new Book("Emma").shout());
```

## More tools

```js
items.pop(); items.shift(); items.splice(1, 1);  // remove
numbers.sort((a, b) => a - b);                   // smallest first
items.slice(0, 3); items.slice(-2);              // copies
"  Hi ".trim().toUpperCase();                    // "HI"
Math.floor(Math.random() * 6) + 1;               // 1 to 6

switch (day) {
  case 1:
    console.log("Monday");
    break;
  default:
    console.log("another day");
}
```

## Modern syntax

```js
const double = (n) => n * 2;
numbers.filter((n) => n % 2 === 0).map((n) => n * n);
const [head, ...tail] = [...first, ...second];

setTimeout(() => console.log("later"), 100);
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
wait(100).then(() => console.log("done"));
await wait(100);

var old = 1;            // older code: belongs to the whole function
```
