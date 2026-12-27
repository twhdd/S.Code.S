#include <iostream>

int main() {
    int goal = 0;
    std::cin >> goal;
    int total = 0;
    int steps = 0;
    while (total <= goal) {
        total += 3;
        ++steps;
    }
    std::cout << steps << "\n";
}
