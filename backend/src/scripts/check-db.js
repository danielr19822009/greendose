const mysql = require('mysql2/promise');
require('dotenv').config();

async function check() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
  });
  
  const [tables] = await conn.execute('SHOW TABLES');
  console.log('Tables:', tables.map(t => Object.values(t)[0]));
  
  const [users] = await conn.execute('SELECT id, cedula, name, role FROM users');
  console.log('Users:', users);
  
  await conn.end();
}
check().catch(e => console.error(e.message));