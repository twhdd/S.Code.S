#include <iostream>

void cheer() {
    std::cout << "Go team!\n";
}

int main() {
    int times = 0;
    std::cin >> times;
    for (int turn = 0; turn < times; ++turn) {
        cheer();
    }
}
