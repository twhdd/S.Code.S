#include <iostream>
#include <random>

int main() {
    unsigned int seed = 0;
    std::cin >> seed;
    std::mt19937 generator(seed);
    for (int turn = 0; turn < 3; ++turn) {
        std::cout << generator() % 6 + 1 << "\n";
    }
}
