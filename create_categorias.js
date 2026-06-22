import { query } from './server/config/db.js';

async function setupCategories() {
  try {
    await query(`
      CREATE TABLE IF NOT EXISTS categorias (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(255) NOT NULL UNIQUE,
        activa BOOLEAN DEFAULT TRUE
      )
    `);

    const defaults = [
      'Soporte Técnico',
      'SAP',
      'Requisición de Material',
      'Desarrollos'
    ];

    for (const cat of defaults) {
      await query('INSERT IGNORE INTO categorias (nombre) VALUES (?)', [cat]);
    }

    console.log('Categorias table created and seeded successfully.');
    process.exit(0);
  } catch (err) {
    console.error('Error creating categories table:', err);
    process.exit(1);
  }
}

setupCategories();
