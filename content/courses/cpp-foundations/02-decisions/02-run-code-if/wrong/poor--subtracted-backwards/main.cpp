#include <iostream>

int main() {
    int money = 0;
    std::cin >> money;

    if (money >= 15) {
        std::cout << "Enjoy the book\n";
    } else {
        std::cout << "You need " << money - 15 << " more\n";
    }
}
