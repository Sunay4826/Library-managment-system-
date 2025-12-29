// Library Model (Borrow Records - Relationship between Student and Book)
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const Student = require('./Student');
const Book = require('./Book');

const BorrowRecord = sequelize.define('BorrowRecord', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  student_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Student,
      key: 'id'
    }
  },
  book_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Book,
      key: 'id'
    }
  },
  borrow_date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  return_date: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('borrowed', 'returned'),
    defaultValue: 'borrowed',
    allowNull: false
  }
}, {
  tableName: 'borrow_records',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// Define associations
BorrowRecord.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });
BorrowRecord.belongsTo(Book, { foreignKey: 'book_id', as: 'book' });
Student.hasMany(BorrowRecord, { foreignKey: 'student_id', as: 'borrowRecords' });
Book.hasMany(BorrowRecord, { foreignKey: 'book_id', as: 'borrowRecords' });

module.exports = BorrowRecord;

