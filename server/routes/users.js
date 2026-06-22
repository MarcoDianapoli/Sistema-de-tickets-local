import express from 'express';
import { query } from '../config/db.js';

const router = express.Router();

// GET all users
router.get('/', async (req, res) => {
  try {
    const users = await query('SELECT user_id, user_name, user_pass, nombre, user_type FROM cctuser ORDER BY user_id DESC');
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Error fetching users' });
  }
});

// POST new user
router.post('/', async (req, res) => {
  const { user_name, user_pass, nombre, user_type } = req.body;
  if (!user_name || !user_pass) {
    return res.status(400).json({ message: 'Username and password are required' });
  }
  
  try {
    // Check if user already exists
    const existing = await query('SELECT user_id FROM cctuser WHERE user_name = ?', [user_name]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Username already exists' });
    }

    const result = await query(
      'INSERT INTO cctuser (user_name, user_pass, nombre, user_type) VALUES (?, ?, ?, ?)',
      [user_name, user_pass, nombre || user_name, user_type || 1]
    );
    
    const [newUser] = await query('SELECT user_id, user_name, user_pass, nombre, user_type FROM cctuser WHERE user_id = ?', [result.insertId]);
    res.status(201).json(newUser);
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ message: 'Error creating user' });
  }
});

// PUT update user
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { user_name, user_pass, nombre, user_type } = req.body;
  
  try {
    const existing = await query('SELECT user_id FROM cctuser WHERE user_id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    await query(
      'UPDATE cctuser SET user_name = ?, user_pass = ?, nombre = ?, user_type = ? WHERE user_id = ?',
      [user_name, user_pass, nombre || user_name, user_type, id]
    );
    
    const [updatedUser] = await query('SELECT user_id, user_name, user_pass, nombre, user_type FROM cctuser WHERE user_id = ?', [id]);
    res.json(updatedUser);
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ message: 'Error updating user' });
  }
});

// DELETE user
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const existing = await query('SELECT user_id FROM cctuser WHERE user_id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    await query('DELETE FROM cctuser WHERE user_id = ?', [id]);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ message: 'Error deleting user' });
  }
});

export default router;
