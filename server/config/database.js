// Database configuration using Sequelize
const { Sequelize } = require('sequelize');
require('dotenv').config();

// Create Sequelize instance
const sequelize = new Sequelize(
  process.env.DB_NAME || 'library_db',
  process.env.DB_USER || 'postgres',
  process.env.DB_PASSWORD || 'postgres',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

// Test database connection
const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');
    
    // Import models AFTER sequelize is initialized
    require('../models/Student');
    require('../models/Book');
    require('../models/Library');
    
    // Sync models with database (creates tables if they don't exist)
    // Force: false - won't drop tables, Alter: false - won't modify existing columns (safer for production)
    await sequelize.sync({ alter: false, force: false });
    console.log('✅ Database models synchronized.');
    
    // Verify tables were created
    const [results] = await sequelize.query(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name IN ('students', 'books', 'borrow_records')"
    );
    const tableNames = results.map(r => r.table_name);
    if (tableNames.length > 0) {
      console.log('✅ Tables created:', tableNames.join(', '));
    } else {
      console.log('⚠️  No tables found - they should be created by sync');
    }
  } catch (error) {
    console.error('❌ Unable to connect to the database:', error);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };

