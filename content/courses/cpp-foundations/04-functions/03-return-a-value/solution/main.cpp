#include <iostream>

int toSeconds(int minutes) {
    return minutes * 60;
}

int main() {
    int first = 0;
    int second = 0;
    std::cin >> first >> second;
    std::cout << toSeconds(first) + toSeconds(second) << "\n";
}
