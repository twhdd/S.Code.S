#include <iostream>
#include <vector>

int main() {
    int count = 0;
    std::cin >> count;

    std::vector<int> scores;
    for (int turn = 0; turn < count - 1; ++turn) {
        int score = 0;
        std::cin >> score;
        scores.push_back(score);
    }

    int total = 0;
    int largest = scores[0];
    for (int score : scores) {
        total += score;
        if (score > largest) {
            largest = score;
        }
    }
    std::cout << "Total: " << total << "\n";
    std::cout << "Largest: " << largest << "\n";
}
