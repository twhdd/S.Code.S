#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> items;
    std::string word;
    while (std::cin >> word) {
        items.push_back(word);
    }
}
