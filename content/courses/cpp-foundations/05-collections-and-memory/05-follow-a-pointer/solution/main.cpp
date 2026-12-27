#include <iostream>

int main() {
    int left = 0;
    int right = 0;
    std::cin >> left >> right;

    int* smaller = &left;
    if (right < left) {
        smaller = &right;
    }
    *smaller += 10;

    std::cout << left << " " << right << "\n";
}
