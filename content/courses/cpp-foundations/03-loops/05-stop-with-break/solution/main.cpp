#include <iostream>
#include <string>

int main() {
    std::string word;
    int count = 0;

    while (std::cin >> word) {
        if (word == "stop") {
            break;
        }
        ++count;
    }
    std::cout << "Words: " << count << "\n";
}
