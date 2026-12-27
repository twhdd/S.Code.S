#include <iostream>

int main() {
    int number = 0;
    std::cin >> number;
    int steps = 0;
    while (number > 1) {
        number = number / 2;
        ++steps;
    }
    std::cout << steps << "\n";
}
