#include <iostream>

int main() {
    int eggs = 31;
    int box = 6;

    std::cout << eggs / static_cast<double>(box) << "\n";
    std::cout << eggs % box << "\n";
    std::cout << eggs * 2 - box << "\n";
}
