#include <iostream>

int main() {
    int number = 0;
    std::cin >> number;
    int steps = 0;
    do {
        number = number / 2;
        ++steps;
    } while (number > 1);
    std::cout << steps << "\n";
}
