#include <iostream>

int bundlePrice(int count, int each = 1) {
    return count * each;
}

int main() {
    int count = 0;
    int each = 0;
    std::cin >> count;
    if (std::cin >> each) {
        std::cout << bundlePrice(count, each) << "\n";
    } else {
        std::cout << bundlePrice(count) << "\n";
    }
}
