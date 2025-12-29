// Dashboard Controller - Provides statistics for the dashboard
const Student = require('../models/Student');
const Book = require('../models/Book');
const BorrowRecord = require('../models/Library');

const getDashboardStats = async (req, res) => {
  try {
    // Get total counts
    const totalStudents = await Student.count();
    const totalBooks = await Book.count();
    
    // Count currently borrowed books (status = 'borrowed')
    const booksBorrowed = await BorrowRecord.count({
      where: { status: 'borrowed' }
    });
    
    // Count available books
    const availableBooks = await Book.count({
      where: { is_available: true }
    });

    res.json({
      totalStudents,
      totalBooks,
      booksBorrowed,
      availableBooks
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard statistics' });
  }
};

module.exports = {
  getDashboardStats
};

