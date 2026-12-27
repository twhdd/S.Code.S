#include <iostream>

int main() {
    int day = 0;
    std::cin >> day;
    switch (day) {
        case 1:
            std::cout << "Monday\n";
            break;
        case 2:
            std::cout << "Tuesday\n";
            break;
        default:
            std::cout << "another day\n";
    }
}
