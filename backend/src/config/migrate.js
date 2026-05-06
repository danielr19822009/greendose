const { pool } = require('./database');
const fs = require('fs');
const path = require('path');

const runMigrations = async () => {
  try {
    const schemaPath = path.join(__dirname, '../../prisma/schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    const connection = await pool.getConnection();
    
    const statements = schema.split(';').filter(stmt => stmt.trim());
    
    for (const statement of statements) {
      if (statement.trim()) {
        await connection.query(statement);
      }
    }
    
    connection.release();
    console.log('Database migrations completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error.message);
    process.exit(1);
  }
};

runMigrations();
