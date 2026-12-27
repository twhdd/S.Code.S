#include <iostream>
#include <string>

int main() {
    std::string word;
    int count = 0;
    while (std::cin >> word) {
        if (word == "stop") {
            std::cout << "Words: " << count << "\n";
            break;
        }
        ++count;
    }
}
