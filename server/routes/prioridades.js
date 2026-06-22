import express from 'express';
import { query } from '../config/db.js';

const router = express.Router();

// GET all priorities
router.get('/', async (req, res) => {
  try {
    const prioridades = await query('SELECT * FROM prioridades ORDER BY horas_resolucion ASC');
    res.json(prioridades);
  } catch (error) {
    console.error('Error fetching prioridades:', error);
    res.status(500).json({ message: 'Error fetching prioridades' });
  }
});

// POST new priority
router.post('/', async (req, res) => {
  const { nombre, horas_resolucion } = req.body;
  if (!nombre || horas_resolucion === undefined) {
    return res.status(400).json({ message: 'Nombre y horas son obligatorios' });
  }
  
  try {
    const result = await query(
      'INSERT INTO prioridades (nombre, horas_resolucion, activa) VALUES (?, ?, 1)',
      [nombre, horas_resolucion]
    );
    const [newPrio] = await query('SELECT * FROM prioridades WHERE id = ?', [result.insertId]);
    res.status(201).json(newPrio);
  } catch (error) {
    console.error('Error creating prioridad:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'La prioridad ya existe' });
    }
    res.status(500).json({ message: 'Error creating prioridad' });
  }
});

// PUT update priority
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { nombre, horas_resolucion, activa } = req.body;
  
  try {
    const existing = await query('SELECT id FROM prioridades WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Prioridad not found' });
    }

    await query(
      'UPDATE prioridades SET nombre = ?, horas_resolucion = ?, activa = ? WHERE id = ?',
      [nombre, horas_resolucion, activa === undefined ? 1 : activa, id]
    );
    
    const [updatedPrio] = await query('SELECT * FROM prioridades WHERE id = ?', [id]);
    res.json(updatedPrio);
  } catch (error) {
    console.error('Error updating prioridad:', error);
    res.status(500).json({ message: 'Error updating prioridad' });
  }
});

// DELETE priority
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const existing = await query('SELECT id FROM prioridades WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Prioridad not found' });
    }

    await query('DELETE FROM prioridades WHERE id = ?', [id]);
    res.json({ message: 'Prioridad eliminada' });
  } catch (error) {
    console.error('Error deleting prioridad:', error);
    res.status(500).json({ message: 'Error deleting prioridad' });
  }
});

export default router;
