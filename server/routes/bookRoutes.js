// Book Routes
const express = require('express');
const router = express.Router();
const {
  getAllBooks,
  getAvailableBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook
} = require('../controllers/bookController');

// GET /books - Get all books with pagination and search
router.get('/', getAllBooks);

// GET /books/available - Get available books only
router.get('/available', getAvailableBooks);

// GET /books/:id - Get single book
router.get('/:id', getBookById);

// POST /books - Create new book
router.post('/', createBook);

// PUT /books/:id - Update book
router.put('/:id', updateBook);

// DELETE /books/:id - Delete book
router.delete('/:id', deleteBook);

module.exports = router;

