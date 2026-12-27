class Account {
  constructor() {
    this.balance = 0;
  }

  deposit(amount) {
    this.balance += amount;
  }
}

function balanceAfter(amounts) {
  const account = new Account();
  for (const amount of amounts) {
    account.deposit(amount);
  }
  return account.balance;
}
