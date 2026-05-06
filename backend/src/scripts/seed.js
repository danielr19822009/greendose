const { pool } = require('../config/database');
const bcrypt = require('bcryptjs');

const seedData = async () => {
  try {
    const connection = await pool.getConnection();
    
    console.log('Seeding database...');

    // Create admin user
    await connection.execute(
      'INSERT IGNORE INTO users (cedula, name, email, phone, address, role) VALUES (?, ?, ?, ?, ?, ?)',
      ['12345678', 'Admin Principal', 'admin@dosis.com', '3001234567', 'Calle 123 #45-67', 'admin']
    );

    // Create operator users
    await connection.execute(
      'INSERT IGNORE INTO users (cedula, name, email, phone, address, role) VALUES (?, ?, ?, ?, ?, ?)',
      ['87654321', 'Juan Domiciliario', 'juan@dosis.com', '3109876543', 'Avenida 68 #23-45', 'operator']
    );

    await connection.execute(
      'INSERT IGNORE INTO users (cedula, name, email, phone, address, role) VALUES (?, ?, ?, ?, ?, ?)',
      ['11223344', 'Maria Repartidora', 'maria@dosis.com', '3201112233', 'Carrera 7 #56-89', 'operator']
    );

    // Create client user
    await connection.execute(
      'INSERT IGNORE INTO users (cedula, name, email, phone, address, role) VALUES (?, ?, ?, ?, ?, ?)',
      ['99887766', 'Cliente Test', 'cliente@dosis.com', '3154445566', 'Calle 100 #12-34', 'client']
    );

    // Create medications
    const medications = [
      ['Paracetamol 500mg', 'Analgésico y antipirético', '500mg', 5000, 100, false],
      ['Ibuprofeno 400mg', 'Antiinflamatorio no esteroideo', '400mg', 8000, 80, false],
      ['Amoxicilina 500mg', 'Antibiótico de amplio espectro', '500mg', 15000, 50, true],
      ['Loratadina 10mg', 'Antihistamínico para alergias', '10mg', 6000, 60, false],
      ['Omeprazol 20mg', 'Inhibidor de bomba de protones', '20mg', 12000, 70, false],
      ['Metformina 850mg', 'Antidiabético oral', '850mg', 10000, 40, true]
    ];

    for (const med of medications) {
      await connection.execute(
        'INSERT IGNORE INTO medications (name, description, dosage, price, stock, requires_prescription) VALUES (?, ?, ?, ?, ?, ?)',
        med
      );
    }

    console.log('Database seeded successfully!');
    console.log('\nTest users created:');
    console.log('- Admin: cedula 12345678');
    console.log('- Operator 1: cedula 87654321');
    console.log('- Operator 2: cedula 11223344');
    console.log('- Client: cedula 99887766');
    
    connection.release();
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error.message);
    process.exit(1);
  }
};

seedData();
