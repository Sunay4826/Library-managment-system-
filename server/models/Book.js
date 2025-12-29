// Book Model
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Book = sequelize.define('Book', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  author: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  publisher: {
    type: DataTypes.STRING,
    allowNull: true, // Allow null initially for migration
    defaultValue: 'Unknown'
  },
  publication_year: {
    type: DataTypes.INTEGER,
    allowNull: true, // Allow null for migration, will be set to NOT NULL after data migration
    defaultValue: new Date().getFullYear()
  },
  is_available: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    allowNull: false
  }
}, {
  tableName: 'books',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = Book;

