#include <iostream>
#include <string>

int countVowels(std::string text) {
    int count = 0;
    for (char letter : text) {
        if (letter == 'a' || letter == 'e' || letter == 'i' || letter == 'o' || letter == 'u' || letter == 'y') {
            ++count;
        }
    }
    return count;
}

int main() {
    std::string line;
    std::getline(std::cin, line);
    std::cout << countVowels(line) << "\n";
}
