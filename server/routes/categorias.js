import express from 'express';
import { query } from '../config/db.js';

const router = express.Router();

// GET all categories
router.get('/', async (req, res) => {
  try {
    const cats = await query('SELECT * FROM categorias ORDER BY id ASC');
    res.json(cats);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ message: 'Error fetching categories' });
  }
});

// POST new category
router.post('/', async (req, res) => {
  const { nombre } = req.body;
  if (!nombre) {
    return res.status(400).json({ message: 'El nombre es obligatorio' });
  }
  
  try {
    const result = await query(
      'INSERT INTO categorias (nombre, activa) VALUES (?, 1)',
      [nombre]
    );
    const [newCat] = await query('SELECT * FROM categorias WHERE id = ?', [result.insertId]);
    res.status(201).json(newCat);
  } catch (error) {
    console.error('Error creating category:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'La categoría ya existe' });
    }
    res.status(500).json({ message: 'Error creating category' });
  }
});

// PUT update category
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { nombre, activa } = req.body;
  
  try {
    const existing = await query('SELECT id FROM categorias WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Categoria not found' });
    }

    await query(
      'UPDATE categorias SET nombre = ?, activa = ? WHERE id = ?',
      [nombre, activa === undefined ? 1 : activa, id]
    );
    
    const [updatedCat] = await query('SELECT * FROM categorias WHERE id = ?', [id]);
    res.json(updatedCat);
  } catch (error) {
    console.error('Error updating category:', error);
    res.status(500).json({ message: 'Error updating category' });
  }
});

// DELETE category
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const existing = await query('SELECT id FROM categorias WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Categoria not found' });
    }

    await query('DELETE FROM categorias WHERE id = ?', [id]);
    res.json({ message: 'Categoria eliminada' });
  } catch (error) {
    console.error('Error deleting category:', error);
    res.status(500).json({ message: 'Error deleting category' });
  }
});

export default router;
