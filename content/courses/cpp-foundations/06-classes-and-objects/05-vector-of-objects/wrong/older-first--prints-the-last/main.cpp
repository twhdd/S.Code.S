#include <iostream>
#include <string>
#include <vector>

class Pet {
public:
    Pet(std::string name, int age) : name(name), age(age) {}

    std::string name;
    int age;
};

int main() {
    std::vector<Pet> pets;
    std::string name;
    int age = 0;
    while (std::cin >> name >> age) {
        pets.push_back(Pet(name, age));
    }
    Pet best = pets[0];
    for (const Pet& pet : pets) {
        if (pet.age > best.age) {
            best = pet;
        }
    }
    std::cout << pets.back().name << "\n";
}
