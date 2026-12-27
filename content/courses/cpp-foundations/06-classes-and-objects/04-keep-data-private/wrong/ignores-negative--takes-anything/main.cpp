#include <iostream>

class Account {
public:
    void deposit(int amount) {
        if (true) {
            balance += amount;
        }
    }

    int total() const {
        return balance;
    }

private:
    int balance = 0;
};

int main() {
    Account account;
    int amount = 0;
    while (std::cin >> amount) {
        account.deposit(amount);
    }
    std::cout << account.total() << "\n";
}
