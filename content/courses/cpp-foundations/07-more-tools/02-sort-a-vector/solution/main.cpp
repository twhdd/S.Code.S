#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> numbers;
    int value = 0;
    while (std::cin >> value) {
        numbers.push_back(value);
    }
    std::sort(numbers.begin(), numbers.end());
    for (int number : numbers) {
        std::cout << number << " ";
    }
    std::cout << "\n";
    std::sort(numbers.rbegin(), numbers.rend());
    for (int number : numbers) {
        std::cout << number << " ";
    }
    std::cout << "\n";
}
