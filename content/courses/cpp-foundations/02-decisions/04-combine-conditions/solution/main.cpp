#include <iostream>

int main() {
    int age = 0;
    int invited = 0;
    std::cin >> age >> invited;

    if (age >= 18 && invited == 1) {
        std::cout << "Come in\n";
    } else {
        std::cout << "Sorry\n";
    }
}
