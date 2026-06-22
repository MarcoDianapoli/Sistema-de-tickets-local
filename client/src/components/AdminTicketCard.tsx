import React, { useState, useEffect, useRef } from 'react';
import { fetchTicket, takeTicket, updateProgress, closeTicket, addComment, fetchPrioridades, assignPriority } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useModal } from '../context/ModalContext';
import { format } from 'date-fns';
import { Clock, Send, X, MessageSquare, ChevronDown, ChevronUp, CheckCircle } from 'lucide-react';

const AdminTicketCard = ({ ticket }) => {
  const { user } = useAuth();
  const socket = useSocket();
  const { showAlert, showPrompt } = useModal();
  const [ticketData, setTicketData] = useState(ticket);
  const [comentarios, setComentarios] = useState([]);
  const [prioridades, setPrioridades] = useState([]);
  const [newComment, setNewComment] = useState('');
  const commentsEndRef = useRef(null);
  
  // Collapse state
  const [isExpanded, setIsExpanded] = useState(false);

  // Quick State
  const [status, setStatus] = useState(ticket.bit === 0 ? 'Open' : ticket.bit === 1 ? 'In Progress' : 'Closed');
  const [tentativa, setTentativa] = useState('');

  useEffect(() => {
    setTicketData(ticket);
    setStatus(ticket.bit === 0 ? 'Open' : ticket.bit === 1 ? 'In Progress' : 'Closed');
  }, [ticket]);

  useEffect(() => {
    // Solo cargar comentarios pesados si se expande, pero por simplicidad de sockets lo mantenemos
    const loadData = async () => {
      try {
        const data = await fetchTicket(ticket.id);
        setTicketData(data.ticket);
        setComentarios(data.comentarios || []);
        if (data.ticket.tentativa_cierre && !String(data.ticket.tentativa_cierre).startsWith('0000')) {
          try {
            const dateObj = new Date(data.ticket.tentativa_cierre);
            if (!isNaN(dateObj.getTime())) {
              dateObj.setMinutes(dateObj.getMinutes() - dateObj.getTimezoneOffset());
              setTentativa(dateObj.toISOString().slice(0, 16)); // YYYY-MM-DDThh:mm
            }
          } catch(e) {}
        }
        
        // Fetch priorities if not loaded
        if (prioridades.length === 0) {
          try {
            const prios = await fetchPrioridades();
            setPrioridades(prios.filter(p => p.activa));
          } catch(err) {}
        }
      } catch (err) {
        console.error(err);
      }
    };
    if (isExpanded && comentarios.length === 0) {
      loadData();
    } else if (!isExpanded && comentarios.length === 0) {
      // Load initially anyway to get count
      loadData();
    }
  }, [ticket.id, isExpanded]);

  useEffect(() => {
    if (!socket) return;
    socket.emit('join_ticket', ticket.id);

    socket.on('new_comment', (comment) => {
      setComentarios(prev => [...prev, comment]);
      if (isExpanded) {
        setTimeout(() => commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
      }
    });

    return () => {
      socket.emit('leave_ticket', ticket.id);
      socket.off('new_comment');
    };
  }, [socket, ticket.id, isExpanded]);

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    setStatus(newStatus);
    let newBit = 0;
    if (newStatus === 'In Progress') newBit = 1;

    try {
      await updateProgress(ticket.id, {
        progreso: ticketData.progreso || 0,
        prioridad: ticketData.prioridad || 0,
        tentativa_cierre: tentativa || null
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handlePriorityChange = async (e) => {
    const newPrio = Number(e.target.value);
    try {
      const updated = await assignPriority(ticket.id, { prioridad: newPrio });
      setTicketData(updated);
      
      // Update local tentativa to reflect new SLA calculation
      if (updated.tentativa_cierre) {
        try {
          const dateObj = new Date(updated.tentativa_cierre);
          if (!isNaN(dateObj.getTime())) {
            dateObj.setMinutes(dateObj.getMinutes() - dateObj.getTimezoneOffset());
            setTentativa(dateObj.toISOString().slice(0, 16));
          }
        } catch(err) {}
      }
      await showAlert('Prioridad asignada y tiempo límite recalculado.');
    } catch (err) {
      console.error(err);
      await showAlert('Error asignando prioridad');
    }
  };

  const handleCloseTicket = async () => {
    const solucion = await showPrompt("¿Cuál fue la solución para este ticket?");
    if (solucion === null) return;
    if (solucion.trim() === "") {
      await showAlert("La solución es obligatoria para cerrar el ticket.");
      return;
    }

    let motivo_retraso = "";
    if (tentativa) {
      const tentativaDate = new Date(tentativa);
      const now = new Date();
      if (now > tentativaDate) {
        motivo_retraso = await showPrompt("Has superado la fecha tentativa de cierre. ¿Por qué se está cerrando tarde este ticket?");
        if (motivo_retraso === null) return; // User cancelled
        if (motivo_retraso.trim() === "") {
          await showAlert("El motivo de retraso es obligatorio porque el ticket se cerró después de la fecha límite.");
          return;
        }
      }
    }

    try {
      await updateProgress(ticket.id, {
        progreso: 100,
        prioridad: ticketData.prioridad || 0,
        tentativa_cierre: tentativa || null
      });
      await closeTicket(ticket.id, { solucion, motivo_retraso });
      setStatus('Closed');
    } catch (err) {
      console.error(err);
      await showAlert("Error al cerrar el ticket.");
    }
  };

  const handleDateChange = async (e) => {
    const date = e.target.value;
    setTentativa(date);
    try {
      await updateProgress(ticket.id, {
        progreso: ticketData.progreso || 0,
        prioridad: ticketData.prioridad || 0,
        tentativa_cierre: date
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleAssign = async (e) => {
    if (e.target.value === 'Me') {
      try {
        await takeTicket(ticket.id, { quien_toma: user.nombre });
        setTicketData({ ...ticketData, toma: user.nombre });
      } catch(err) {
        console.error(err);
      }
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      await addComment(ticket.id, {
        comentario: newComment,
        user_id: user.id
      });
      setNewComment('');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ 
      background: '#1a1a1a', 
      borderRadius: '8px', 
      padding: '1.5rem', 
      marginBottom: '1rem',
      border: '1px solid rgba(255,255,255,0.05)',
      boxShadow: '0 4px 6px rgba(0,0,0,0.3)',
      transition: 'all 0.3s ease'
    }}>
      {/* Top Row (Always Visible) */}
      <div 
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', cursor: 'pointer' }}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div style={{ flex: 1 }}>
          <h3 style={{ fontSize: '1.2rem', margin: 0, color: ticketData.bit === 2 ? '#888' : '#fff', fontStyle: ticketData.bit === 2 ? 'italic' : 'normal', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {isExpanded ? <ChevronUp size={20} color="#888" /> : <ChevronDown size={20} color="#888" />}
            {ticketData.problema?.split('\n')[0] || `Ticket #${ticket.id}`}
            <span style={{ 
              fontSize: '0.75rem', 
              background: status === 'Closed' ? 'rgba(255,255,255,0.05)' : status === 'Open' ? 'rgba(255,255,255,0.1)' : 'rgba(255, 193, 7, 0.2)', 
              color: status === 'Closed' ? '#888' : status === 'Open' ? '#aaa' : '#ffc107', 
              fontStyle: status === 'Closed' ? 'italic' : 'normal',
              padding: '2px 8px', borderRadius: '12px', marginLeft: '0.5rem' 
            }}>
              {status === 'Closed' ? 'Cerrado' : status}
            </span>
          </h3>
          {!isExpanded && (
            <p style={{ color: 'var(--text-secondary)', margin: '0.5rem 0 0 2rem', fontSize: '0.9rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '80%' }}>
              {ticketData.problema?.split('\n').slice(1).join(' ') || ticketData.categoria}
            </p>
          )}
        </div>
        
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <span style={{ color: '#888', fontSize: '0.85rem' }}>
            {ticketData.toma ? `Asignado a: ${ticketData.toma}` : 'Sin Asignar'}
          </span>
        </div>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="fade-in" style={{ marginTop: '1rem', marginLeft: '2rem' }}>
          {/* Full Description */}
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.5', whiteSpace: 'pre-wrap' }}>
            {ticketData.problema?.split('\n').slice(1).join('\n') || ticketData.categoria}
          </p>

          {/* Middle Row (Controls) */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                <Clock size={14} />
                <span>Reportado: {ticketData.fecha_reporte ? format(new Date(ticketData.fecha_reporte), 'MM/dd/yyyy h:mm a') : ''}</span>
              </div>
              {ticketData.bit === 2 && ticketData.fecha_sol && !String(ticketData.fecha_sol).startsWith('0000') && (
                (() => {
                  const isLate = ticketData.tentativa_cierre && new Date(ticketData.fecha_sol) > new Date(ticketData.tentativa_cierre);
                  const color = isLate ? '#f44336' : '#4caf50';
                  return (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color, fontSize: '0.85rem' }}>
                      <CheckCircle size={14} />
                      <span>Terminado: {format(new Date(ticketData.fecha_sol), 'MM/dd/yyyy h:mm a')}</span>
                    </div>
                  );
                })()
              )}
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {ticketData.bit === 2 ? (
                tentativa && (
                  <span style={{ color: '#888', fontStyle: 'italic', fontSize: '0.85rem', padding: '0.4rem 0.5rem' }}>
                    Estimado original: {format(new Date(tentativa), 'dd/MM/yyyy h:mm a')}
                  </span>
                )
              ) : (
                <input 
                  type="datetime-local" 
                  value={tentativa}
                  onChange={handleDateChange}
                  style={{ background: '#121212', border: '1px solid #333', color: '#fff', padding: '0.4rem 0.5rem', borderRadius: '4px', fontSize: '0.85rem' }} 
                />
              )}
              {ticketData.bit === 2 ? (
                <span style={{ color: '#888', fontStyle: 'italic', fontSize: '0.85rem', padding: '0.4rem 0.5rem' }}>Cerrado</span>
              ) : (
                <>
                  <select 
                    value={ticketData.prioridad || ''} 
                    onChange={handlePriorityChange} 
                    style={{ background: '#121212', border: '1px solid #333', color: '#fff', padding: '0.4rem 0.5rem', borderRadius: '4px', fontSize: '0.85rem' }}
                  >
                    <option value="" disabled>Asignar Prioridad...</option>
                    {prioridades.map(p => (
                      <option key={p.id} value={p.id}>{p.nombre} ({p.horas_resolucion}h)</option>
                    ))}
                  </select>
                  <select value={status} onChange={handleStatusChange} style={{ background: '#121212', border: '1px solid #333', color: '#fff', padding: '0.4rem 0.5rem', borderRadius: '4px', fontSize: '0.85rem' }}>
                    <option value="Open">Pendiente</option>
                    <option value="In Progress">En Proceso</option>
                  </select>
                </>
              )}
              {!ticketData.toma && (
                <select onChange={handleAssign} style={{ background: '#121212', border: '1px solid #333', color: '#fff', padding: '0.4rem 0.5rem', borderRadius: '4px', fontSize: '0.85rem' }}>
                  <option>Asignar a...</option>
                  <option value="Me">Asignarme a mí</option>
                </select>
              )}
              {ticketData.bit !== 2 && (
                <button 
                  onClick={handleCloseTicket}
                  style={{ background: '#4caf50', border: 'none', color: '#fff', padding: '0.4rem 1rem', borderRadius: '4px', fontSize: '0.85rem', cursor: 'pointer', fontWeight: 600, transition: 'background 0.2s' }}
                  onMouseOver={e=>e.currentTarget.style.background='#3d8c40'} 
                  onMouseOut={e=>e.currentTarget.style.background='#4caf50'}
                >
                  Cerrar Ticket
                </button>
              )}
            </div>
          </div>

          {/* Solution & Delay Reason (If Closed) */}
          {ticketData.bit === 2 && (ticketData.solucion || ticketData.motivo_retraso) && (
            <div style={{ marginTop: '1rem', background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '6px', borderLeft: '3px solid #888' }}>
              {ticketData.solucion && (
                <div style={{ marginBottom: ticketData.motivo_retraso ? '1rem' : '0' }}>
                  <strong style={{ display: 'block', fontSize: '0.85rem', color: '#aaa', textTransform: 'uppercase', marginBottom: '0.2rem' }}>Solución</strong>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: '#fff', whiteSpace: 'pre-wrap' }}>{ticketData.solucion}</p>
                </div>
              )}
              {ticketData.motivo_retraso && (
                <div>
                  <strong style={{ display: 'block', fontSize: '0.85rem', color: '#f44336', textTransform: 'uppercase', marginBottom: '0.2rem' }}>Motivo de Retraso</strong>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: '#ffbaba', whiteSpace: 'pre-wrap' }}>{ticketData.motivo_retraso}</p>
                </div>
              )}
            </div>
          )}

          {/* Comments Section */}
          <div style={{ marginTop: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#fff', fontSize: '0.9rem', marginBottom: '1rem', fontWeight: 500 }}>
              <MessageSquare size={16} />
              <span>Comments ({comentarios.length})</span>
            </div>
            
            {comentarios.length > 0 && (
              <div style={{ marginBottom: '1rem', maxHeight: '200px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                {comentarios.map((c, idx) => (
                  <div key={idx} style={{ marginBottom: '0.75rem', background: 'rgba(255,255,255,0.02)', padding: '0.75rem', borderRadius: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#888', marginBottom: '0.4rem' }}>
                      <span style={{ fontWeight: 600, color: '#aaa' }}>{c.autor_nombre}</span>
                      <span>{c.fecha_creacion && !String(c.fecha_creacion).startsWith('0000') ? format(new Date(c.fecha_creacion), 'MM/dd/yyyy h:mm a') : ''}</span>
                    </div>
                    <div style={{ fontSize: '0.9rem', color: '#ddd', lineHeight: '1.4' }}>{c.comentario}</div>
                  </div>
                ))}
                <div ref={commentsEndRef} />
              </div>
            )}

            {ticketData.bit !== 2 ? (
              <form onSubmit={handleAddComment} style={{ display: 'flex', gap: '0.5rem' }}>
                <input 
                  type="text" 
                  placeholder="Add an admin note..." 
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  style={{ flex: 1, background: '#121212', border: '1px solid #333', color: '#fff', padding: '0.75rem 1rem', borderRadius: '6px', fontSize: '0.9rem', outline: 'none' }}
                />
                <button type="submit" style={{ background: '#333', border: 'none', color: '#fff', padding: '0.75rem 1.2rem', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s' }} onMouseOver={e=>e.currentTarget.style.background='#555'} onMouseOut={e=>e.currentTarget.style.background='#333'}>
                  <Send size={18} />
                </button>
              </form>
            ) : (
              <p style={{ marginTop: '1rem', fontSize: '0.85rem', color: '#888', fontStyle: 'italic', textAlign: 'center' }}>
                Este ticket está cerrado, ya no admite nuevos comentarios.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminTicketCard;
