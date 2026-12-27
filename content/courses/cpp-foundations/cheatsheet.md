## Printing and reading

```cpp
std::cout << "Hello\n";          // show text, \n ends the line
int age = 0;
std::cin >> age;                 // read a number or one word
std::getline(std::cin, name);    // read a whole line into a std::string
```

## Types and sums

```cpp
int cups = 3;                    // whole number
double price = 2.5;              // number with a point
bool open = true;                // true or false
char grade = 'B';                // one character
std::string city = "Lima";       // text, needs <string>
17 / 5;                          // 3, int division drops the rest
17 % 5;                          // 2, the rest
total += cups;                   // add to what is there
```

## Comparing

```cpp
a == b    a != b                 // same, different
a > b     a >= b                 // more, at least
a < b     a <= b                 // less, at most
x > 0 && x < 10                  // both must be true
x == 1 || x == 2                 // either may be true
std::cout << std::boolalpha;     // print true and false, not 1 and 0
```

## Decisions

```cpp
if (score >= 90) {
    std::cout << "gold\n";
} else if (score >= 50) {
    std::cout << "silver\n";
} else {
    std::cout << "try again\n";
}
```

## Loops

```cpp
for (int turn = 1; turn <= 3; ++turn) {   // 1, 2, 3
}

while (count < 3) {
    ++count;
}

while (std::cin >> word) {                // every word of the input
    if (word == "stop") {
        break;                            // leave a loop early
    }
}
```

## Functions

```cpp
int area(int width, int height = 1) {     // height is 1 unless given
    return width * height;
}

void cheer() {                            // gives nothing back
    std::cout << "Go!\n";
}
```

## Text

```cpp
std::string name = "Sam";
name.size();                     // 3
name[0];                         // 'S'
for (char letter : name) {
    std::cout << letter << "\n";
}
```

## Vectors and maps

```cpp
std::vector<int> scores = {4, 9};         // needs <vector>
scores.push_back(7);                      // add to the end
scores[0];                                // first
scores.size();                            // how many
for (int score : scores) {
}

std::map<std::string, int> ages;          // needs <map>
ages["Ana"] = 31;                         // add or change
ages.contains("Ana");                     // true
```

## References and pointers

```cpp
void reset(int& value) { value = 0; }     // changes the caller's variable

int apples = 4;
int* chosen = &apples;                    // the address of apples
*chosen = 9;                              // apples is now 9

std::unique_ptr<int> owner = std::make_unique<int>(7);   // needs <memory>
std::unique_ptr<int> next = std::move(owner);            // owner is now empty
```

## Classes

```cpp
// a comment
std::cout << "a\tb \\ c\n";   // tab, one backslash, end of line
double eight = std::pow(2, 3); // #include <cmath>
int* none = nullptr;

class Book {
public:
    Book(std::string title) : title(title) {}   // constructor

    std::string name() const {                  // method
        return title;
    }

private:
    std::string title;
};
```

## More tools

```cpp
std::sort(v.begin(), v.end());        // <algorithm>
v.pop_back();                         // last item
v.erase(v.begin() + 1);               // item at position 1
word.size(); word.substr(0, 3);
std::toupper(letter);                 // <cctype>
std::mt19937 generator(seed);         // <random>
generator() % 6 + 1;                  // 1 to 6

switch (day) {
    case 1:
        std::cout << "Monday\n";
        break;
    default:
        std::cout << "another day\n";
}
```
