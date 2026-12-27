#include <iostream>

void tryBonus(int& score) {
    score += 5;
}

void addBonus(int& score) {
    score += 5;
}

int main() {
    int score = 0;
    std::cin >> score;
    tryBonus(score);
    std::cout << score << "\n";
    addBonus(score);
    std::cout << score << "\n";
}
