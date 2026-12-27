#include <iostream>

int area(int width, int height) {
    return width + height;
}

int cost(int width, int height, int price) {
    return area(width, height) * price;
}

int main() {
    int width = 0;
    int height = 0;
    int price = 0;
    std::cin >> width >> height >> price;
    std::cout << "Area: " << area(width, height) << "\n";
    std::cout << "Cost: " << cost(width, height, price) << "\n";
}
