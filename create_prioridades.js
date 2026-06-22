import { query } from './server/config/db.js';

async function setupPrioridades() {
  try {
    await query(`
      CREATE TABLE IF NOT EXISTS prioridades (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(255) NOT NULL UNIQUE,
        horas_resolucion INT NOT NULL,
        activa BOOLEAN DEFAULT TRUE
      )
    `);

    const defaults = [
      { nombre: 'Baja', horas: 48 },
      { nombre: 'Media', horas: 24 },
      { nombre: 'Alta', horas: 4 },
      { nombre: 'Crítica', horas: 1 }
    ];

    for (const p of defaults) {
      await query('INSERT IGNORE INTO prioridades (nombre, horas_resolucion) VALUES (?, ?)', [p.nombre, p.horas]);
    }

    console.log('Prioridades table created and seeded successfully.');
    process.exit(0);
  } catch (err) {
    console.error('Error creating prioridades table:', err);
    process.exit(1);
  }
}

setupPrioridades();
