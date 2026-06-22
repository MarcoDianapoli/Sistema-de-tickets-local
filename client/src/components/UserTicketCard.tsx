import React, { useState, useEffect, useRef } from 'react';
import { fetchTicket, addComment } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { format } from 'date-fns';
import { Clock, Send, MessageSquare, ChevronDown, ChevronUp, CheckCircle } from 'lucide-react';

const UserTicketCard = ({ ticket }) => {
  const { user } = useAuth();
  const socket = useSocket();
  const [ticketData, setTicketData] = useState(ticket);
  const [comentarios, setComentarios] = useState([]);
  const [newComment, setNewComment] = useState('');
  const commentsEndRef = useRef(null);
  
  // Collapse state
  const [isExpanded, setIsExpanded] = useState(false);

  const status = ticketData.bit === 0 ? 'Pendiente' : ticketData.bit === 1 ? 'En Proceso' : 'Cerrado';

  useEffect(() => {
    setTicketData(ticket);
  }, [ticket]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await fetchTicket(ticket.id);
        setTicketData(data.ticket);
        setComentarios(data.comentarios || []);
      } catch (err) {
        console.error(err);
      }
    };
    if (isExpanded && comentarios.length === 0) {
      loadData();
    } else if (!isExpanded && comentarios.length === 0) {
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
            <span style={{ fontSize: '0.75rem', background: ticketData.bit === 0 ? 'rgba(255,255,255,0.1)' : ticketData.bit === 1 ? 'rgba(255, 193, 7, 0.2)' : 'rgba(255,255,255,0.05)', color: ticketData.bit === 0 ? '#aaa' : ticketData.bit === 1 ? '#ffc107' : '#888', fontStyle: ticketData.bit === 2 ? 'italic' : 'normal', padding: '2px 8px', borderRadius: '12px', marginLeft: '0.5rem', textTransform: 'uppercase' }}>
              {status}
            </span>
            {ticketData.prioridad_nombre && (
              <span style={{ fontSize: '0.75rem', background: 'rgba(244, 67, 54, 0.1)', color: '#f44336', padding: '2px 8px', borderRadius: '12px', marginLeft: '0.5rem', fontWeight: 'bold', fontStyle: 'normal' }}>
                {ticketData.prioridad_nombre}
              </span>
            )}
          </h3>
          {!isExpanded && (
            <p style={{ color: ticketData.bit === 2 ? '#666' : 'var(--text-secondary)', fontStyle: ticketData.bit === 2 ? 'italic' : 'normal', margin: '0.5rem 0 0 2rem', fontSize: '0.9rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '80%' }}>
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

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                <Clock size={14} />
                <span>Reportado: {ticketData.fecha_reporte ? format(new Date(ticketData.fecha_reporte), 'dd/MM/yyyy h:mm a') : ''}</span>
              </div>
              
              {ticketData.bit !== 2 && ticketData.tentativa_cierre && !String(ticketData.tentativa_cierre).startsWith('0000') && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#ffc107', fontSize: '0.85rem' }}>
                  <Clock size={14} />
                  <span>Cierre estimado: {format(new Date(ticketData.tentativa_cierre), 'dd/MM/yyyy h:mm a')}</span>
                </div>
              )}

              {ticketData.bit === 2 && ticketData.fecha_sol && !String(ticketData.fecha_sol).startsWith('0000') && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#4caf50', fontSize: '0.85rem' }}>
                  <CheckCircle size={14} />
                  <span>Terminado: {format(new Date(ticketData.fecha_sol), 'dd/MM/yyyy h:mm a')}</span>
                </div>
              )}
            </div>
          </div>

          {/* Comments Section */}
          <div style={{ marginTop: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#fff', fontSize: '0.9rem', marginBottom: '1rem', fontWeight: 500 }}>
              <MessageSquare size={16} />
              <span>Comentarios ({comentarios.length})</span>
            </div>
            
            {comentarios.length > 0 && (
              <div style={{ marginBottom: '1rem', maxHeight: '200px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                {comentarios.map((c, idx) => (
                  <div key={idx} style={{ marginBottom: '0.75rem', background: 'rgba(255,255,255,0.02)', padding: '0.75rem', borderRadius: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#888', marginBottom: '0.4rem' }}>
                      <span style={{ fontWeight: 600, color: '#aaa' }}>{c.autor_nombre}</span>
                      <span>{c.fecha_creacion && !String(c.fecha_creacion).startsWith('0000') ? format(new Date(c.fecha_creacion), 'dd/MM/yyyy h:mm a') : ''}</span>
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
                  placeholder="Escribe un comentario..." 
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  style={{ flex: 1, background: '#121212', border: '1px solid #333', color: '#fff', padding: '0.75rem 1rem', borderRadius: '6px', fontSize: '0.9rem', outline: 'none' }}
                />
                <button type="submit" style={{ background: '#333', border: 'none', color: '#fff', padding: '0.75rem 1.2rem', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s' }} onMouseOver={e=>e.currentTarget.style.background='#555'} onMouseOut={e=>e.currentTarget.style.background='#333'}>
                  <Send size={18} />
                </button>
              </form>
            ) : (
              <p style={{ fontSize: '0.85rem', color: '#888', fontStyle: 'italic' }}>
                Este ticket está cerrado, ya no admite nuevos comentarios.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default UserTicketCard;
