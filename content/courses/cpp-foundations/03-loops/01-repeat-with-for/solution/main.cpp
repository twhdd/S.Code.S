#include <iostream>

int main() {
    int laps = 0;
    std::cin >> laps;
    for (int lap = 1; lap <= laps; ++lap) {
        std::cout << "Lap " << lap << "\n";
    }
}
