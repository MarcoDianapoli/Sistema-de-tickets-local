import express from 'express';
import { query } from '../config/db.js';

const router = express.Router();

// Obtener todos los tickets
router.get('/', async (req, res) => {
  try {
    const tickets = await query(`
      SELECT d.*, p.nombre as prioridad_nombre 
      FROM datos d 
      LEFT JOIN prioridades p ON d.prioridad = p.id 
      ORDER BY d.fecha_reporte DESC
    `);
    res.json(tickets);
  } catch (error) {
    console.error('Error fetching tickets:', error);
    res.status(500).json({ message: 'Error fetching tickets' });
  }
});

// Obtener un ticket por ID con sus comentarios
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const tickets = await query(`
      SELECT d.*, p.nombre as prioridad_nombre 
      FROM datos d 
      LEFT JOIN prioridades p ON d.prioridad = p.id 
      WHERE d.id = ?
    `, [id]);
    if (tickets.length === 0) return res.status(404).json({ message: 'Ticket not found' });
    
    // Obtener comentarios
    const comentarios = await query(`
      SELECT c.*, u.user_name as autor_nombre 
      FROM comentarios c 
      LEFT JOIN cctuser u ON c.user_id = u.user_id 
      WHERE c.ticket_id = ? 
      ORDER BY c.fecha_creacion ASC
    `, [id]);

    res.json({ ticket: tickets[0], comentarios });
  } catch (error) {
    console.error('Error fetching ticket:', error);
    res.status(500).json({ message: 'Error fetching ticket' });
  }
});

// Crear ticket
router.post('/', async (req, res) => {
  const { reporta, area, problema, categoria, prioridad } = req.body;
  
  try {
    const result = await query(
      `INSERT INTO datos (reporta, area, problema, categoria, fecha_reporte, bit, progreso, toma, solucion, fecha_toma, fecha_sol, fecha_ter, comentarios, prioridad, tentativa_cierre) 
       VALUES (?, ?, ?, ?, NOW(), 0, 0, '', '', NULL, NULL, NULL, '', 0, NULL)`,
      [reporta, area, problema, categoria || 'Soporte Técnico']
    );
    
    const newTicketId = result.insertId;
    const [newTicket] = await query('SELECT * FROM datos WHERE id = ?', [newTicketId]);
    
    // Emitir evento por socket a todos (para que el admin vea el nuevo ticket)
    req.io.emit('ticket_created', newTicket);
    
    res.status(201).json(newTicket);
  } catch (error) {
    console.error('Error creating ticket:', error);
    res.status(500).json({ message: 'Error creating ticket' });
  }
});

// Tomar ticket
router.put('/:id/take', async (req, res) => {
  const { id } = req.params;
  const { quien_toma } = req.body; // El admin manda su nombre o el del técnico
  
  try {
    const tickets = await query('SELECT * FROM datos WHERE id = ?', [id]);
    if (tickets.length === 0) return res.status(404).json({ message: 'Ticket not found' });
    
    const ticket = tickets[0];
    const progresoInicial = ticket.categoria === 'Soporte Técnico' ? 50 : 0;

    await query(
      `UPDATE datos SET toma = ?, fecha_toma = NOW(), bit = 1, progreso = ? WHERE id = ?`,
      [quien_toma, progresoInicial, id]
    );

    const [updatedTicket] = await query('SELECT * FROM datos WHERE id = ?', [id]);
    
    // Notificar actualización
    req.io.emit('ticket_updated', updatedTicket);
    res.json(updatedTicket);
  } catch (error) {
    console.error('Error taking ticket:', error);
    res.status(500).json({ message: 'Error taking ticket' });
  }
});

// Actualizar progreso
router.put('/:id/progress', async (req, res) => {
  const { id } = req.params;
  const { progreso, prioridad, tentativa_cierre, comentarios } = req.body;
  
  try {
    // Si viene tentativa_cierre actualizarla, también la prioridad
    await query(
      `UPDATE datos SET progreso = ?, prioridad = ?, tentativa_cierre = COALESCE(?, tentativa_cierre), comentarios = ? WHERE id = ?`,
      [progreso, prioridad || 0, tentativa_cierre || null, comentarios || '', id]
    );

    const [updatedTicket] = await query('SELECT * FROM datos WHERE id = ?', [id]);
    
    req.io.emit('ticket_updated', updatedTicket);
    res.json(updatedTicket);
  } catch (error) {
    console.error('Error updating progress:', error);
    res.status(500).json({ message: 'Error updating progress' });
  }
});

// Asignar prioridad y recalcular tentativa de cierre
router.put('/:id/priority', async (req, res) => {
  const { id } = req.params;
  const { prioridad } = req.body;
  
  try {
    let horasSLA = 24;
    const dbPrio = await query('SELECT horas_resolucion FROM prioridades WHERE id = ?', [prioridad]);
    if (dbPrio && dbPrio.length > 0) {
      horasSLA = dbPrio[0].horas_resolucion;
    }

    // Actualizamos prioridad y calculamos tentativa_cierre a partir de AHORA o fecha_reporte.
    // Lo más justo es que corra a partir del momento que el admin asigna la prioridad.
    await query(
      `UPDATE datos SET prioridad = ?, tentativa_cierre = DATE_ADD(NOW(), INTERVAL ? HOUR) WHERE id = ?`,
      [prioridad, horasSLA, id]
    );

    const [updatedTicket] = await query(`
      SELECT d.*, p.nombre as prioridad_nombre 
      FROM datos d 
      LEFT JOIN prioridades p ON d.prioridad = p.id 
      WHERE d.id = ?
    `, [id]);
    
    req.io.emit('ticket_updated', updatedTicket);
    res.json(updatedTicket);
  } catch (error) {
    console.error('Error assigning priority:', error);
    res.status(500).json({ message: 'Error assigning priority' });
  }
});

// Cerrar ticket
router.put('/:id/close', async (req, res) => {
  const { id } = req.params;
  const { solucion, motivo_retraso } = req.body;
  
  try {
    const tickets = await query('SELECT * FROM datos WHERE id = ?', [id]);
    if (tickets.length === 0) return res.status(404).json({ message: 'Ticket not found' });
    const ticket = tickets[0];

    // Verificar tentativa de cierre
    const now = new Date();
    const tentativa = ticket.tentativa_cierre ? new Date(ticket.tentativa_cierre) : null;
    
    // Si se superó la tentativa, motivo_retraso es obligatorio
    if (tentativa && now > tentativa && !motivo_retraso) {
      return res.status(400).json({ message: 'Se superó el tiempo estimado de cierre. El motivo de retraso es obligatorio.' });
    }

    // Calcular tiempos en minutos
    let tiempo_toma_minutos = null;
    let tiempo_cierre_minutos = null;
    
    if (ticket.fecha_reporte && ticket.fecha_toma && ticket.fecha_toma !== '0000-00-00 00:00:00') {
      const tomaDate = new Date(ticket.fecha_toma);
      const reporteDate = new Date(ticket.fecha_reporte);
      tiempo_toma_minutos = Math.round((tomaDate - reporteDate) / 60000);
    }

    if (ticket.fecha_toma && ticket.fecha_toma !== '0000-00-00 00:00:00') {
      const tomaDate = new Date(ticket.fecha_toma);
      tiempo_cierre_minutos = Math.round((now - tomaDate) / 60000);
    }

    await query(
      `UPDATE datos SET 
       solucion = ?, 
       fecha_sol = NOW(), 
       progreso = 100, 
       bit = 2,
       motivo_retraso = ?,
       tiempo_toma_minutos = ?,
       tiempo_cierre_minutos = ?
       WHERE id = ?`,
      [solucion, motivo_retraso || null, Math.max(0, tiempo_toma_minutos || 0), Math.max(0, tiempo_cierre_minutos || 0), id]
    );

    const [updatedTicket] = await query('SELECT * FROM datos WHERE id = ?', [id]);
    
    req.io.emit('ticket_updated', updatedTicket);
    res.json(updatedTicket);
  } catch (error) {
    console.error('Error closing ticket:', error);
    res.status(500).json({ message: 'Error closing ticket' });
  }
});

// Agregar comentario
router.post('/:id/comments', async (req, res) => {
  const { id } = req.params;
  const { user_id, comentario } = req.body;
  
  try {
    const result = await query(
      'INSERT INTO comentarios (ticket_id, user_id, comentario, fecha_creacion) VALUES (?, ?, ?, NOW())',
      [id, user_id, comentario]
    );
    
    const [newComment] = await query(`
      SELECT c.*, u.user_name as autor_nombre 
      FROM comentarios c 
      LEFT JOIN cctuser u ON c.user_id = u.user_id 
      WHERE c.id = ?
    `, [result.insertId]);

    // Emitir a la sala de este ticket
    req.io.to(`ticket_${id}`).emit('new_comment', newComment);
    
    res.status(201).json(newComment);
  } catch (error) {
    console.error('Error adding comment:', error);
    res.status(500).json({ message: 'Error adding comment' });
  }
});

export default router;
