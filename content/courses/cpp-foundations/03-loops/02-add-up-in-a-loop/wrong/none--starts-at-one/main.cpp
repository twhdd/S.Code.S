#include <iostream>

int main() {
    int count = 0;
    std::cin >> count;

    int total = count == 0 ? 1 : 0;
    for (int turn = 0; turn < count; ++turn) {
        int amount = 0;
        std::cin >> amount;
        total += amount;
    }
    std::cout << "Total: " << total << "\n";
}
