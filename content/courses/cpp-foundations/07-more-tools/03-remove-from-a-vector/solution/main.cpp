#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> items;
    std::string word;
    while (std::cin >> word) {
        items.push_back(word);
    }
    items.pop_back();
    items.erase(items.begin() + 1);
    for (const std::string& item : items) {
        std::cout << item << "\n";
    }
}
