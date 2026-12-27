class Book {
  constructor(title, pages) {
    this.title = title;
    this.pages = pages;
  }

  describe() {
    return `${this.title}: ${this.pages}`;
  }
}

const novel = new Book("Emma", 300);
console.log(novel.describe());
