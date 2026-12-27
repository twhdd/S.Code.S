#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> numbers;
    int value = 0;
    while (std::cin >> value) {
        numbers.push_back(value);
    }
}
