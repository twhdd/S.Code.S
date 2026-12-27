#include <iostream>
#include <string>

int main() {
    std::string word;
    int count = 0;
    while (std::cin >> word) {
        ++count;
        if (word == "stop") {
            break;
        }
    }
    std::cout << "Words: " << count << "\n";
}
