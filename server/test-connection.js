// Quick database connection test
require('dotenv').config();
const { sequelize } = require('./config/database');

async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log('✅ PostgreSQL connection established successfully!');
    
    // Test a simple query
    const [results] = await sequelize.query('SELECT version() as version');
    console.log('✅ Database version:', results[0].version);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    process.exit(1);
  }
}

testConnection();
