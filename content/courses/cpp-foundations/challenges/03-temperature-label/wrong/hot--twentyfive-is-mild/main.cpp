#include <iostream>

int main() {
    int degrees = 0;
    std::cin >> degrees;
    if (degrees < 10) {
        std::cout << "cold\n";
    } else if (degrees <= 25) {
        std::cout << "mild\n";
    } else {
        std::cout << "hot\n";
    }
}
