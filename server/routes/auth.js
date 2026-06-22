import express from 'express';
import { query } from '../config/db.js';

const router = express.Router();

// Login endpoint
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    // Buscar usuario
    const users = await query('SELECT * FROM cctuser WHERE user_name = ?', [username]);
    
    if (users.length === 0) {
      return res.status(401).json({ message: 'Usuario no encontrado' });
    }

    const user = users[0];

    // Verificar contraseña (usamos plain text de la db vieja, pero si usan bcrypt habría que usar bcrypt.compare)
    if (user.user_pass !== password) {
      return res.status(401).json({ message: 'Contraseña incorrecta' });
    }

    // Identificar si es admin (solo user_type 99 es admin, usamos Number() por seguridad)
    const isAdmin = Number(user.user_type) === 99;

    // En un sistema real aquí se firmaría un JWT, pero para este scope devolveremos los datos del usuario
    res.json({
      id: user.user_id,
      username: user.user_name,
      nombre: user.nombre || user.user_name,
      role: isAdmin ? 'admin' : 'user',
      user_type: user.user_type
    });

  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ message: 'Error en el servidor' });
  }
});

export default router;
