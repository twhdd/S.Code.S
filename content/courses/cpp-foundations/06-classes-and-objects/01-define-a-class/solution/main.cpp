#include <iostream>

class Robot {
public:
    void status() {
        std::cout << "ready\n";
    }
};

int main() {
    Robot helper;
    helper.status();
}
