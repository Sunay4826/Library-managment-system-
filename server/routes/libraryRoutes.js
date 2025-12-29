// Borrow Records Routes (Library/Borrow Management)
const express = require('express');
const router = express.Router();
const {
  getAllBorrowRecords,
  getBorrowRecordById,
  createBorrowRecord,
  updateBorrowRecord,
  returnBook,
  deleteBorrowRecord
} = require('../controllers/libraryController');

// GET /borrow - Get all borrow records with pagination and search
router.get('/', getAllBorrowRecords);

// GET /borrow/:id - Get single borrow record
router.get('/:id', getBorrowRecordById);

// POST /borrow - Create new borrow record
router.post('/', createBorrowRecord);

// PUT /borrow/:id - Update borrow record
router.put('/:id', updateBorrowRecord);

// POST /borrow/:id/return - Return a book
router.post('/:id/return', returnBook);

// DELETE /borrow/:id - Delete borrow record
router.delete('/:id', deleteBorrowRecord);

module.exports = router;
