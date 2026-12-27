#include <iostream>

int main() {
    int age = 0;
    std::cin >> age;

    if (age < 5) {
        std::cout << "Free\n";
    } else if (age <= 18) {
        std::cout << "Child: 6\n";
    } else if (age < 65) {
        std::cout << "Adult: 12\n";
    } else {
        std::cout << "Senior: 8\n";
    }
}
