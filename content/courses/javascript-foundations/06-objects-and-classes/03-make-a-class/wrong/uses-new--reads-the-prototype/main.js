class Book {
  constructor(title, pages) {
    this.title = title;
    this.pages = pages;
  }

  describe() {
    return `${this.title}: ${this.pages} pages`;
  }
}

const novel = Object.create(Book.prototype);
novel.title = "Emma";
novel.pages = 300;
console.log(novel.describe());
