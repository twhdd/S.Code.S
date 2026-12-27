#include <iostream>
#include <vector>

char gradeFor(int average) {
    if (average >= 90) {
        return 'A';
    } else if (average >= 80) {
        return 'B';
    } else if (average >= 70) {
        return 'C';
    } else if (average >= 60) {
        return 'D';
    }
    return 'F';
}

int main() {
    int count = 0;
    std::cin >> count;
    std::vector<int> scores;
    for (int turn = 0; turn < count; ++turn) {
        int score = 0;
        std::cin >> score;
        scores.push_back(score);
    }

    int total = 0;
    int highest = 0;
    for (int score : scores) {
        total += score;
        if (score > highest) {
            highest = score;
        }
    }
    const int average = (total + count / 2) / count;

    std::cout << "Average: " << average << "\n";
    std::cout << "Highest: " << highest << "\n";
    std::cout << "Grade: " << gradeFor(average) << "\n";
}
