#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, int> stock = {{"apple", 4}, {"kiwi", 7}};
    std::string item;
    std::cin >> item;
    if (stock.contains(item)) {
        std::cout << stock[item] << "\n";
    } else {
        std::cout << "none" << "\n";
    }
}
