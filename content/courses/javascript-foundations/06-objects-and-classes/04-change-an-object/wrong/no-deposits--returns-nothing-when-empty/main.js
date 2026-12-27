class Account {
  constructor() {
    this.balance = 0;
  }

  deposit(amount) {
    this.balance += amount;
  }
}

function balanceAfter(amounts) {
  if (amounts.length === 0) return;
  const account = new Account();
  for (const amount of amounts) {
    account.deposit(amount);
  }
  return account.balance;
}
