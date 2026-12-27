#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, int> stock = {{"apple", 5}, {"pear", 0}, {"plum", 12}};
    std::string fruit;
    std::cin >> fruit;

    if (stock[fruit] > 0) {
        std::cout << stock[fruit] << "\n";
    } else {
        std::cout << "Not sold\n";
    }
}
