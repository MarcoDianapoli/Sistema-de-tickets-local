import React, { useState, useEffect, useRef } from 'react';
import { fetchTicket, takeTicket, updateProgress, closeTicket, addComment } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useModal } from '../context/ModalContext';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { X, Send } from 'lucide-react';
import { playMessageSound } from '../utils/sounds';

const TicketModal = ({ ticket, onClose }) => {
  const { user } = useAuth();
  const socket = useSocket();
  const { showAlert } = useModal();
  const [ticketData, setTicketData] = useState(ticket);
  const [comentarios, setComentarios] = useState([]);
  const [newComment, setNewComment] = useState('');
  
  // Forms state
  const [progreso, setProgreso] = useState(ticket.progreso || 0);
  const [prioridad, setPrioridad] = useState(ticket.prioridad || 0);
  const [tentativaCierre, setTentativaCierre] = useState('');
  const [solucion, setSolucion] = useState('');
  const [motivoRetraso, setMotivoRetraso] = useState('');
  
  const [error, setError] = useState('');
  const commentsEndRef = useRef(null);

  useEffect(() => {
    const loadFullTicket = async () => {
      try {
        const data = await fetchTicket(ticket.id);
        setTicketData(data.ticket);
        setComentarios(data.comentarios || []);
        setProgreso(data.ticket.progreso);
        setPrioridad(data.ticket.prioridad);
        if (data.ticket.tentativa_cierre && !data.ticket.tentativa_cierre.startsWith('0000')) {
          try {
            // Convert DB datetime to local datetime-local format
            const date = new Date(data.ticket.tentativa_cierre);
            if (!isNaN(date.getTime())) {
              date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
              setTentativaCierre(date.toISOString().slice(0, 16));
            }
          } catch(e) { console.error(e); }
        }
      } catch (err) {
        console.error(err);
      }
    };
    loadFullTicket();
  }, [ticket.id]);

  useEffect(() => {
    if (!socket) return;
    socket.emit('join_ticket', ticket.id);

    socket.on('new_comment', (comment) => {
      setComentarios(prev => [...prev, comment]);
      // Quité la condición de "solo si es otro usuario" para que puedas probarlo tú mismo
      playMessageSound();
      setTimeout(() => commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    });

    return () => {
      socket.emit('leave_ticket', ticket.id);
      socket.off('new_comment');
    };
  }, [socket, ticket.id]);

  const handleTake = async () => {
    try {
      await takeTicket(ticket.id, { quien_toma: user.nombre });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUpdateProgress = async (e) => {
    e.preventDefault();
    try {
      await updateProgress(ticket.id, {
        progreso: Number(progreso),
        prioridad: Number(prioridad),
        tentativa_cierre: tentativaCierre || null
      });
      await showAlert('Progreso actualizado');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleClose = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await closeTicket(ticket.id, {
        solucion,
        motivo_retraso: motivoRetraso
      });
      await showAlert('Ticket cerrado correctamente');
      onClose();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSendComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      await addComment(ticket.id, {
        user_id: user.id,
        comentario: newComment
      });
      setNewComment('');
    } catch (err) {
      console.error(err);
    }
  };

  const isDelayed = () => {
    if (!ticketData.tentativa_cierre || ticketData.tentativa_cierre.startsWith('0000')) return false;
    try {
      const tentativa = new Date(ticketData.tentativa_cierre);
      if (isNaN(tentativa.getTime())) return false;
      const now = new Date();
      return now > tentativa;
    } catch(e) { return false; }
  };

  return (
    <div className="modal-overlay fade-in">
      <div className="modal-content" style={{ display: 'flex', flexDirection: 'column', height: '90vh', maxWidth: '1000px' }}>
        <div className="modal-header">
          <h3 style={{ margin: 0, color: 'var(--accent-color)' }}>Gestionar Ticket #{ticketData.id}</h3>
          <button className="btn btn-ghost" onClick={onClose} style={{ padding: '0.25rem' }}>
            <X size={24} />
          </button>
        </div>

        <div className="modal-body" style={{ display: 'flex', gap: '2rem', flex: 1, overflow: 'hidden', padding: 0 }}>
          {/* Lado izquierdo: Detalles y Formularios */}
          <div style={{ flex: 1, padding: '1.5rem', overflowY: 'auto' }}>
            
            {error && <div style={{ color: 'var(--danger)', marginBottom: '1rem', padding: '1rem', background: 'rgba(198, 107, 107, 0.1)', borderRadius: '8px' }}>{error}</div>}

            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1.5rem', borderRadius: '12px', marginBottom: '2rem' }}>
              <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Reporta</span>
                  <div style={{ fontWeight: 600 }}>{ticketData.reporta}</div>
                </div>
                <div style={{ flex: 1 }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Área / Categoría</span>
                  <div style={{ fontWeight: 600 }}>{ticketData.area} / {ticketData.categoria}</div>
                </div>
                <div style={{ flex: 1 }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Técnico Asignado</span>
                  <div style={{ fontWeight: 600, color: 'var(--accent-color)' }}>{ticketData.toma || 'Nadie'}</div>
                </div>
              </div>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Problema</span>
              <p style={{ marginTop: '0.5rem', background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '8px' }}>
                {ticketData.problema}
              </p>
            </div>

            {ticketData.bit === 0 && (
              <div style={{ textAlign: 'center', padding: '2rem' }}>
                <h3 style={{ marginBottom: '1rem' }}>Este ticket está pendiente</h3>
                <button className="btn btn-primary" onClick={handleTake} style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}>
                  Tomar Ticket
                </button>
              </div>
            )}

            {ticketData.bit === 1 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                {/* Formulario de Progreso */}
                <div style={{ border: '1px solid var(--glass-border)', padding: '1.5rem', borderRadius: '12px' }}>
                  <h4 style={{ marginBottom: '1rem', color: 'var(--accent-color)' }}>Actualizar Progreso</h4>
                  <form onSubmit={handleUpdateProgress}>
                    <div className="input-group">
                      <label>Porcentaje ({progreso}%)</label>
                      <input 
                        type="range" 
                        min="0" max="100" 
                        value={progreso} 
                        onChange={(e) => setProgreso(e.target.value)} 
                        style={{ width: '100%', cursor: 'pointer' }}
                      />
                    </div>
                    
                    <div style={{ display: 'flex', gap: '1rem' }}>
                      <div className="input-group" style={{ flex: 1 }}>
                        <label>Prioridad</label>
                        <select className="input-field" value={prioridad} onChange={(e) => setPrioridad(e.target.value)}>
                          <option value={0}>Baja</option>
                          <option value={1}>Media</option>
                          <option value={2}>Alta</option>
                        </select>
                      </div>
                      
                      <div className="input-group" style={{ flex: 1 }}>
                        <label>Tentativa de Cierre</label>
                        <input 
                          type="datetime-local" 
                          className="input-field"
                          value={tentativaCierre}
                          onChange={(e) => setTentativaCierre(e.target.value)}
                        />
                      </div>
                    </div>
                    
                    <button type="submit" className="btn btn-secondary" style={{ marginTop: '1rem' }}>
                      Guardar Avances
                    </button>
                  </form>
                </div>

                {/* Formulario de Cierre */}
                <div style={{ border: '1px solid rgba(107, 198, 133, 0.3)', padding: '1.5rem', borderRadius: '12px', background: 'rgba(107, 198, 133, 0.05)' }}>
                  <h4 style={{ marginBottom: '1rem', color: 'var(--success)' }}>Cerrar Ticket</h4>
                  <form onSubmit={handleClose}>
                    <div className="input-group">
                      <label>Solución Aplicada</label>
                      <textarea 
                        className="input-field" 
                        required 
                        value={solucion}
                        onChange={(e) => setSolucion(e.target.value)}
                        placeholder="Describe cómo se solucionó..."
                      />
                    </div>
                    
                    {isDelayed() && (
                      <div className="input-group" style={{ borderLeft: '4px solid var(--danger)', paddingLeft: '1rem' }}>
                        <label style={{ color: 'var(--danger)' }}>⚠️ Se superó el tiempo tentativo. Motivo de retraso requerido:</label>
                        <textarea 
                          className="input-field" 
                          required 
                          value={motivoRetraso}
                          onChange={(e) => setMotivoRetraso(e.target.value)}
                          placeholder="Explica por qué se retrasó la solución..."
                        />
                      </div>
                    )}
                    
                    <button type="submit" className="btn btn-primary" style={{ background: 'var(--success)' }}>
                      Cerrar Definitivamente
                    </button>
                  </form>
                </div>
              </div>
            )}
            
            {ticketData.bit === 2 && (
              <div style={{ border: '1px solid var(--glass-border)', padding: '1.5rem', borderRadius: '12px', background: 'rgba(0,0,0,0.2)' }}>
                <h4 style={{ color: 'var(--success)', marginBottom: '1rem' }}>Ticket Cerrado</h4>
                <div style={{ marginBottom: '1rem' }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Solución</span>
                  <p style={{ marginTop: '0.5rem' }}>{ticketData.solucion}</p>
                </div>
                {ticketData.motivo_retraso && (
                  <div>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Motivo de Retraso</span>
                    <p style={{ marginTop: '0.5rem', color: 'var(--warning)' }}>{ticketData.motivo_retraso}</p>
                  </div>
                )}
              </div>
            )}

          </div>

          {/* Lado derecho: Chat de Comentarios */}
          <div style={{ width: '350px', borderLeft: '1px solid var(--glass-border)', display: 'flex', flexDirection: 'column', background: 'rgba(0,0,0,0.2)' }}>
            <div style={{ padding: '1rem', borderBottom: '1px solid var(--glass-border)' }}>
              <h4 style={{ margin: 0 }}>Comentarios / Bitácora</h4>
            </div>
            
            <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {comentarios.map((c, idx) => (
                <div key={idx} style={{ 
                  background: c.user_id === user.id ? 'var(--primary-color)' : 'rgba(255,255,255,0.05)',
                  padding: '1rem', 
                  borderRadius: '12px',
                  borderBottomRightRadius: c.user_id === user.id ? '2px' : '12px',
                  borderBottomLeftRadius: c.user_id !== user.id ? '2px' : '12px',
                  alignSelf: c.user_id === user.id ? 'flex-end' : 'flex-start',
                  maxWidth: '90%'
                }}>
                  <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)', marginBottom: '0.25rem', display: 'flex', justifyContent: 'space-between' }}>
                    <span>{c.autor_nombre}</span>
                    <span>{c.fecha_creacion && !c.fecha_creacion.startsWith('0000') ? format(new Date(c.fecha_creacion), 'HH:mm') : ''}</span>
                  </div>
                  <div>{c.comentario}</div>
                </div>
              ))}
              <div ref={commentsEndRef} />
            </div>

            <div style={{ padding: '1rem', borderTop: '1px solid var(--glass-border)' }}>
              <form onSubmit={handleSendComment} style={{ display: 'flex', gap: '0.5rem' }}>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="Escribe un comentario..." 
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  style={{ flex: 1 }}
                />
                <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem' }}>
                  <Send size={18} />
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketModal;
