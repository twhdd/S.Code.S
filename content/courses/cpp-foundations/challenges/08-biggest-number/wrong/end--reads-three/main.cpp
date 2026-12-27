#include <iostream>

int main() {
    int largest = 0;
    std::cin >> largest;

    int number = 0;
    for (int turn = 0; turn < 1; ++turn) {
        std::cin >> number;
        if (number > largest) {
            largest = number;
        }
    }
    std::cout << largest << "\n";
}
