#include <iostream>

int main() {
    int age = 0;
    std::cin >> age;
    std::cout << std::boolalpha << (age >= 13 || age <= 19) << "\n";
}
