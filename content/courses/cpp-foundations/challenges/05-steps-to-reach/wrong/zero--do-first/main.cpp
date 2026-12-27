#include <iostream>

int main() {
    int goal = 0;
    std::cin >> goal;
    int total = 0;
    int steps = 0;
    do {
        total += 3;
        ++steps;
    } while (total < goal);
    std::cout << steps << "\n";
}
