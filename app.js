const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const port = 3000;
app.use(express.json());
const booksFile = path.join(__dirname, 'books.json');
function getBooks() {
  if (!fs.existsSync(booksFile)) fs.writeFileSync(booksFile, '[]');
  const data = fs.readFileSync(booksFile, 'utf-8');
  return JSON.parse(data||'[]');
}
function saveBooks(books) {
  fs.writeFileSync(booksFile, JSON.stringify(books, null, 2));
}
app.get('/books', (req, res) => {
  const books = getBooks();
  res.json(books);
});
app.get('/books/available', (req, res) => {
  const books = getBooks();
  const available = books.filter(book => book.available);
  res.json(available);
});
app.post('/books', (req, res) => {
  const { title, author, available } = req.body;
  if (!title || !author || available === undefined) {
    return res.status(400).json({ message:'include title, author, and availability'});
  }
  const books = getBooks();
  const id = books.length > 0 ? books[books.length - 1].id + 1 : 1;
  const newBook = { id, title, author, available };
  books.push(newBook);
  saveBooks(books);
  res.status(201).json(newBook);
});
app.put('/books/:id', (req, res) => {
  const bookId = parseInt(req.params.id);
  const { title, author, available } = req.body;
  const books = getBooks();
  const book = books.find(b => b.id === bookId);
  if (!book) return res.status(404).json({ message:'book not found' });
  if (title !== undefined) book.title = title;
  if (author !== undefined) book.author = author;
  if (available !== undefined) book.available = available;
  saveBooks(books);
  res.json({ message:'book updated', book });
});
app.delete('/books/:id', (req, res) => {
  const bookId = parseInt(req.params.id);
  const books = getBooks();
  const index = books.findIndex(b => b.id === bookId);
  if (index === -1) return res.status(404).json({ message:'book not found'});
  books.splice(index, 1);
  saveBooks(books);
  res.json({ message:'book deleted'});
});
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
