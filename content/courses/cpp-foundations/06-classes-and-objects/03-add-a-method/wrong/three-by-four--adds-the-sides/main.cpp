#include <iostream>

class Rectangle {
public:
    Rectangle(int width, int height) : width(width), height(height) {}

    int area() const {
        return width + height;
    }

private:
    int width;
    int height;
};

int main() {
    int width = 0;
    int height = 0;
    std::cin >> width >> height;
    Rectangle shape(width, height);
    std::cout << shape.area() << "\n";
}
