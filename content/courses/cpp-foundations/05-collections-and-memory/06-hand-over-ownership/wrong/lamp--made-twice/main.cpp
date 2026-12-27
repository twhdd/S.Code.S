#include <iostream>
#include <memory>
#include <string>
#include <utility>

int main() {
    std::string item;
    std::cin >> item;

    std::unique_ptr<std::string> first = std::make_unique<std::string>(item);
    std::unique_ptr<std::string> second = std::make_unique<std::string>(item);

    if (!first) {
        std::cout << "First: empty\n";
    }
    std::cout << "Second: " << *second << "\n";
}
