const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

// Helper to normalize books list whether books is an object keyed by ID or an array
function getBooksList() {
  if (Array.isArray(books)) {
    return books.map((book, idx) => ({ id: book.id ?? String(idx + 1), ...book }));
  }
  return Object.entries(books || {}).map(([id, book]) => ({ id, ...book }));
}

// Register a new user
public_users.post("/register", (req, res) => {
  const { username, password } = req.body || {};

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }

  const userExists = users.some((user) => user.username === username);
  if (userExists) {
    return res.status(409).json({ message: "Username already exists" });
  }

  users.push({ username, password });
  return res.status(201).json({ message: "User successfully registered. Now you can login" });
});

// Get the book list available in the shop
public_users.get('/', function (req, res) {
  return res.status(200).json({ books });
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn', function (req, res) {
  const { isbn } = req.params;

  if (!Array.isArray(books) && books && books[isbn]) {
    return res.status(200).json(books[isbn]);
  }

  const found = getBooksList().find((b) => String(b.isbn) === String(isbn) || String(b.id) === String(isbn));
  if (!found) {
    return res.status(404).json({ message: "Book not found" });
  }

  return res.status(200).json(found);
});

// Get book details based on author
public_users.get('/author/:author', function (req, res) {
  const authorParam = req.params.author.toLowerCase();
  const matchingBooks = getBooksList().filter(
    (book) => book.author && book.author.toLowerCase() === authorParam
  );

  if (matchingBooks.length === 0) {
    return res.status(404).json({ message: "No books found for this author" });
  }

  return res.status(200).json({ booksbyauthor: matchingBooks });
});

// Get all books based on title
public_users.get('/title/:title', function (req, res) {
  const titleParam = req.params.title.toLowerCase();
  const matchingBooks = getBooksList().filter(
    (book) => book.title && book.title.toLowerCase() === titleParam
  );

  if (matchingBooks.length === 0) {
    return res.status(404).json({ message: "No books found with this title" });
  }

  return res.status(200).json({ booksbytitle: matchingBooks });
});

// Get book review
public_users.get('/review/:isbn', function (req, res) {
  const { isbn } = req.params;

  if (!Array.isArray(books) && books && books[isbn]) {
    return res.status(200).json(books[isbn].reviews || {});
  }

  const found = getBooksList().find((b) => String(b.isbn) === String(isbn) || String(b.id) === String(isbn));
  if (!found) {
    return res.status(404).json({ message: "Book not found" });
  }

  return res.status(200).json(found.reviews || {});
});

module.exports.general = public_users;
