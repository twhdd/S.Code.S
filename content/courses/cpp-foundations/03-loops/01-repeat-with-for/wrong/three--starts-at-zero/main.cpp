#include <iostream>

int main() {
    int laps = 0;
    std::cin >> laps;
    for (int lap = 0; lap <= laps; ++lap) {
        std::cout << "Lap " << lap << "\n";
    }
}
