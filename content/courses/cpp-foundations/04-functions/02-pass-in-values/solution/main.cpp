#include <iostream>
#include <string>

void greet(std::string name) {
    std::cout << "Good morning, " << name << ".\n";
}

int main() {
    std::string first;
    std::string second;
    std::cin >> first >> second;
    greet(first);
    greet(second);
}
