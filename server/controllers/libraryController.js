// Borrow Record Controller - Handles all borrow/library-related operations
const BorrowRecord = require('../models/Library');
const Student = require('../models/Student');
const Book = require('../models/Book');

// Get all borrow records with pagination and search
const getAllBorrowRecords = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const offset = (page - 1) * limit;

    // Build where clause for search
    let whereClause = {};
    if (search) {
      whereClause = {
        [require('sequelize').Op.or]: [
          { '$student.name$': { [require('sequelize').Op.iLike]: `%${search}%` } },
          { '$book.name$': { [require('sequelize').Op.iLike]: `%${search}%` } }
        ]
      };
    }

    const { count, rows } = await BorrowRecord.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Student,
          as: 'student',
          attributes: ['id', 'name', 'class']
        },
        {
          model: Book,
          as: 'book',
          attributes: ['id', 'name', 'author']
        }
      ],
      limit,
      offset,
      order: [['created_at', 'DESC']]
    });

    // Format response
    const formattedRecords = rows.map(record => ({
      id: record.id,
      student_id: record.student_id,
      book_id: record.book_id,
      student_name: record.student?.name || 'N/A',
      book_name: record.book?.name || 'N/A',
      borrow_date: record.borrow_date,
      return_date: record.return_date,
      status: record.status,
      created_at: record.created_at
    }));

    res.json({
      records: formattedRecords,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalRecords: count
    });
  } catch (error) {
    console.error('Error fetching borrow records:', error);
    res.status(500).json({ error: 'Failed to fetch borrow records' });
  }
};

// Get single borrow record by ID
const getBorrowRecordById = async (req, res) => {
  try {
    const record = await BorrowRecord.findByPk(req.params.id, {
      include: [
        {
          model: Student,
          as: 'student',
          attributes: ['id', 'name', 'class']
        },
        {
          model: Book,
          as: 'book',
          attributes: ['id', 'name', 'author']
        }
      ]
    });
    
    if (!record) {
      return res.status(404).json({ error: 'Borrow record not found' });
    }
    
    res.json({
      ...record.toJSON(),
      student_name: record.student?.name,
      book_name: record.book?.name
    });
  } catch (error) {
    console.error('Error fetching borrow record:', error);
    res.status(500).json({ error: 'Failed to fetch borrow record' });
  }
};

// Create new borrow record
const createBorrowRecord = async (req, res) => {
  try {
    const { student_id, book_id, borrow_date, return_date } = req.body;
    
    // Validate required fields
    if (!student_id || !book_id || !borrow_date) {
      return res.status(400).json({ error: 'Student, Book, and Borrow Date are required' });
    }

    // Validate that student and book exist
    const student = await Student.findByPk(student_id);
    const book = await Book.findByPk(book_id);

    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }
    if (!book) {
      return res.status(404).json({ error: 'Book not found' });
    }

    // Check if book is available
    if (!book.is_available) {
      return res.status(400).json({ error: 'Book is currently not available' });
    }

    // Create borrow record
    const record = await BorrowRecord.create({
      student_id,
      book_id,
      borrow_date,
      return_date: return_date || null,
      status: 'borrowed'
    });

    // Update book availability
    book.is_available = false;
    await book.save();

    // Fetch with relations for response
    const createdRecord = await BorrowRecord.findByPk(record.id, {
      include: [
        { model: Student, as: 'student', attributes: ['id', 'name'] },
        { model: Book, as: 'book', attributes: ['id', 'name'] }
      ]
    });

    res.status(201).json({
      ...createdRecord.toJSON(),
      student_name: createdRecord.student?.name,
      book_name: createdRecord.book?.name
    });
  } catch (error) {
    console.error('Error creating borrow record:', error);
    res.status(500).json({ error: 'Failed to create borrow record' });
  }
};

// Update borrow record (for editing or returning)
const updateBorrowRecord = async (req, res) => {
  try {
    const { id } = req.params;
    const { student_id, book_id, borrow_date, return_date, status } = req.body;

    const record = await BorrowRecord.findByPk(id);
    if (!record) {
      return res.status(404).json({ error: 'Borrow record not found' });
    }

    const oldBookId = record.book_id;
    const oldStatus = record.status;

    // Validate student and book if provided
    if (student_id) {
      const student = await Student.findByPk(student_id);
      if (!student) {
        return res.status(404).json({ error: 'Student not found' });
      }
      record.student_id = student_id;
    }

    if (book_id && book_id !== oldBookId) {
      // If changing book, update availability of old and new book
      const oldBook = await Book.findByPk(oldBookId);
      if (oldBook && oldStatus === 'borrowed') {
        oldBook.is_available = true;
        await oldBook.save();
      }

      const newBook = await Book.findByPk(book_id);
      if (!newBook) {
        return res.status(404).json({ error: 'Book not found' });
      }
      if (!newBook.is_available && oldStatus === 'borrowed') {
        return res.status(400).json({ error: 'New book is not available' });
      }
      record.book_id = book_id;
      if (oldStatus === 'borrowed') {
        newBook.is_available = false;
        await newBook.save();
      }
    }

    if (borrow_date) record.borrow_date = borrow_date;
    if (return_date !== undefined) record.return_date = return_date;
    if (status) {
      record.status = status;
      
      // Update book availability based on status
      const book = await Book.findByPk(record.book_id);
      if (book) {
        book.is_available = (status === 'returned');
        await book.save();
      }
    }

    await record.save();

    // Fetch with relations for response
    const updatedRecord = await BorrowRecord.findByPk(record.id, {
      include: [
        { model: Student, as: 'student', attributes: ['id', 'name'] },
        { model: Book, as: 'book', attributes: ['id', 'name'] }
      ]
    });

    res.json({
      ...updatedRecord.toJSON(),
      student_name: updatedRecord.student?.name,
      book_name: updatedRecord.book?.name
    });
  } catch (error) {
    console.error('Error updating borrow record:', error);
    res.status(500).json({ error: 'Failed to update borrow record' });
  }
};

// Return a book (mark as returned)
const returnBook = async (req, res) => {
  try {
    const { id } = req.params;
    const record = await BorrowRecord.findByPk(id);
    
    if (!record) {
      return res.status(404).json({ error: 'Borrow record not found' });
    }

    if (record.status === 'returned') {
      return res.status(400).json({ error: 'Book is already returned' });
    }

    record.status = 'returned';
    record.return_date = new Date().toISOString().split('T')[0];
    await record.save();

    // Update book availability
    const book = await Book.findByPk(record.book_id);
    if (book) {
      book.is_available = true;
      await book.save();
    }

    res.json({ message: 'Book returned successfully', record });
  } catch (error) {
    console.error('Error returning book:', error);
    res.status(500).json({ error: 'Failed to return book' });
  }
};

// Delete borrow record
const deleteBorrowRecord = async (req, res) => {
  try {
    const { id } = req.params;
    const record = await BorrowRecord.findByPk(id);
    
    if (!record) {
      return res.status(404).json({ error: 'Borrow record not found' });
    }

    // If book was borrowed, make it available again
    if (record.status === 'borrowed') {
      const book = await Book.findByPk(record.book_id);
      if (book) {
        book.is_available = true;
        await book.save();
      }
    }

    await record.destroy();
    res.json({ message: 'Borrow record deleted successfully' });
  } catch (error) {
    console.error('Error deleting borrow record:', error);
    res.status(500).json({ error: 'Failed to delete borrow record' });
  }
};

module.exports = {
  getAllBorrowRecords,
  getBorrowRecordById,
  createBorrowRecord,
  updateBorrowRecord,
  returnBook,
  deleteBorrowRecord
};
