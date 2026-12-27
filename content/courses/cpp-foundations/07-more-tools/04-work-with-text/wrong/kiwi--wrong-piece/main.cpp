#include <cctype>
#include <iostream>
#include <string>

int main() {
    std::string word;
    std::cin >> word;
    std::cout << word.size() << "\n";
    std::cout << word.substr(1, 3) << "\n";
    for (char& letter : word) {
        letter = std::toupper(letter);
    }
    std::cout << word << "\n";
}
