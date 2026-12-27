#include <iostream>

int main() {
    int largest = 0;
    std::cin >> largest;

    int number = 0;
    while (std::cin >> number) {
        largest = number;
    }
    std::cout << largest << "\n";
}
