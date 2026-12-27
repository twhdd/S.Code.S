#include <iostream>
#include <string>

class Book {
public:
    Book(std::string title, int pages) : title(title), pages(pages) {}

    void describe() {
        std::cout << title << ": " << pages << " pages\n";
    }

private:
    std::string title;
    int pages;
};

int main() {
    std::string title;
    int pages = 0;
    std::cin >> title >> pages;
    Book book(title, pages);
    book.describe();
}
