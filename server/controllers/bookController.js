// Book Controller - Handles all book-related operations
const Book = require('../models/Book');

// Get all books with pagination and search
const getAllBooks = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const offset = (page - 1) * limit;

    // Build where clause for search
    const whereClause = search
      ? {
          [require('sequelize').Op.or]: [
            { name: { [require('sequelize').Op.iLike]: `%${search}%` } },
            { author: { [require('sequelize').Op.iLike]: `%${search}%` } },
            { publisher: { [require('sequelize').Op.iLike]: `%${search}%` } }
          ]
        }
      : {};

    const { count, rows } = await Book.findAndCountAll({
      where: whereClause,
      limit,
      offset,
      order: [['created_at', 'DESC']]
    });

    res.json({
      books: rows,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalRecords: count
    });
  } catch (error) {
    console.error('Error fetching books:', error);
    res.status(500).json({ error: 'Failed to fetch books' });
  }
};

// Get available books only
const getAvailableBooks = async (req, res) => {
  try {
    const books = await Book.findAll({
      where: { is_available: true },
      order: [['name', 'ASC']]
    });
    res.json({ books });
  } catch (error) {
    console.error('Error fetching available books:', error);
    res.status(500).json({ error: 'Failed to fetch available books' });
  }
};

// Get single book by ID
const getBookById = async (req, res) => {
  try {
    const book = await Book.findByPk(req.params.id);
    if (!book) {
      return res.status(404).json({ error: 'Book not found' });
    }
    res.json(book);
  } catch (error) {
    console.error('Error fetching book:', error);
    res.status(500).json({ error: 'Failed to fetch book' });
  }
};

// Create new book
const createBook = async (req, res) => {
  try {
    const { name, author, publisher, publication_year } = req.body;
    
    // Validate required fields
    if (!name || !author || !publisher || !publication_year) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const book = await Book.create({
      name,
      author,
      publisher,
      publication_year: parseInt(publication_year),
      is_available: true
    });

    res.status(201).json(book);
  } catch (error) {
    console.error('Error creating book:', error);
    res.status(500).json({ error: 'Failed to create book' });
  }
};

// Update book
const updateBook = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, author, publisher, publication_year, is_available } = req.body;

    const book = await Book.findByPk(id);
    if (!book) {
      return res.status(404).json({ error: 'Book not found' });
    }

    // Update fields
    if (name) book.name = name;
    if (author) book.author = author;
    if (publisher) book.publisher = publisher;
    if (publication_year) book.publication_year = parseInt(publication_year);
    if (is_available !== undefined) book.is_available = is_available;

    await book.save();
    res.json(book);
  } catch (error) {
    console.error('Error updating book:', error);
    res.status(500).json({ error: 'Failed to update book' });
  }
};

// Delete book
const deleteBook = async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`Attempting to delete book with ID: ${id}`);
    
    const book = await Book.findByPk(id);
    
    if (!book) {
      return res.status(404).json({ error: 'Book not found' });
    }

    // Check if book has borrow records in both tables (library and borrow_records)
    const BorrowRecord = require('../models/Library');
    const { sequelize } = require('../config/database');
    
    // Check borrow_records table
    const borrowRecords = await BorrowRecord.findAll({ where: { book_id: parseInt(id) } });
    console.log(`Found ${borrowRecords.length} borrow records for book ${id}`);
    
    // Also check old library table if it exists
    const [libraryRecords] = await sequelize.query(
      "SELECT COUNT(*) as count FROM library WHERE book_id = :bookId",
      { replacements: { bookId: parseInt(id) } }
    ).catch(() => [[{ count: 0 }]]); // If table doesn't exist, return 0
    
    const totalRecords = borrowRecords.length + parseInt(libraryRecords[0]?.count || 0);
    console.log(`Total records (borrow_records + library): ${totalRecords}`);
    
    if (totalRecords > 0) {
      return res.status(400).json({ 
        error: `Cannot delete book. This book has ${totalRecords} active borrow record(s). Please return all books first.` 
      });
    }

    // Delete the book
    await book.destroy();
    console.log(`Book ${id} deleted successfully`);
    res.json({ message: 'Book deleted successfully' });
  } catch (error) {
    console.error('Error deleting book:', error);
    console.error('Error details:', {
      name: error.name,
      message: error.message,
      stack: error.stack
    });
    
    // Handle foreign key constraint errors
    if (error.name === 'SequelizeForeignKeyConstraintError' || error.name === 'SequelizeDatabaseError') {
      return res.status(400).json({ 
        error: 'Cannot delete book. This book has active borrow records. Please return all books first.' 
      });
    }
    
    res.status(500).json({ 
      error: error.message || 'Failed to delete book',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  getAllBooks,
  getAvailableBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook
};
