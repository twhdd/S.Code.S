#include <iostream>
#include <vector>

int main() {
    std::vector<int> prices = {4, 9, 2, 7};
    int position = 0;
    std::cin >> position;
    std::cout << prices[position - 1] << "\n";
    std::cout << prices.size() << "\n";
}
