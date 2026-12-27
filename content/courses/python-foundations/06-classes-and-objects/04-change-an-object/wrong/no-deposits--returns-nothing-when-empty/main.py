class Account:
    def __init__(self):
        self.balance = 0

    def deposit(self, amount):
        self.balance += amount

def balance_after(amounts):
    if not amounts:
        return None
    account = Account()
    for amount in amounts:
        account.deposit(amount)
    return account.balance
