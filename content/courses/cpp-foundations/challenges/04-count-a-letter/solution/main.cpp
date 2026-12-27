#include <iostream>
#include <string>

int main() {
    std::string word;
    char letter = ' ';
    std::cin >> word >> letter;
    int count = 0;
    for (char next : word) {
        if (next == letter) {
            ++count;
        }
    }
    std::cout << count << "\n";
}
