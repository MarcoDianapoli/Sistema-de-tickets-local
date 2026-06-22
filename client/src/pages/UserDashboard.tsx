import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useModal } from '../context/ModalContext';
import { createTicket, fetchTickets, fetchCategorias } from '../services/api';
import { CheckCircle, Send, Clock, MessageSquare } from 'lucide-react';
import { format } from 'date-fns';
import UserTicketCard from '../components/UserTicketCard';

const UserDashboard = () => {
  const { user } = useAuth();
  const socket = useSocket();
  const { showAlert } = useModal();
  const [tickets, setTickets] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [formData, setFormData] = useState({
    reporta: user?.nombre || '',
    area: '',
    categoria: '',
    problema: '',
    descripcion: '' 
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const loadTickets = async () => {
    try {
      const data = await fetchTickets();
      setTickets(data.filter(t => t.reporta === user?.nombre));
    } catch (e) {
      console.error(e);
    }
  };

  const loadCategorias = async () => {
    try {
      const data = await fetchCategorias();
      setCategorias(data.filter(c => c.activa));
      if (data.length > 0) {
        setFormData(prev => ({ ...prev, categoria: data[0].nombre }));
      }
    } catch (e) {
      console.error('Error fetching categories', e);
    }
  };

  useEffect(() => {
    loadTickets();
    loadCategorias();
  }, [user]);

  useEffect(() => {
    if (!socket) return;

    const handleTicketCreated = (newTicket) => {
      if (newTicket.reporta === user?.nombre) {
        setTickets((prev) => [newTicket, ...prev]);
      }
    };

    const handleTicketUpdated = (updatedTicket) => {
      setTickets((prev) => prev.map(t => t.id === updatedTicket.id ? updatedTicket : t));
    };

    socket.on('ticket_created', handleTicketCreated);
    socket.on('ticket_updated', handleTicketUpdated);

    return () => {
      socket.off('ticket_created', handleTicketCreated);
      socket.off('ticket_updated', handleTicketUpdated);
    };
  }, [socket, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...formData,
        problema: `${formData.problema}\n\n${formData.descripcion}`
      };
      await createTicket(payload);
      setSuccess(true);
      setFormData({ ...formData, problema: '', descripcion: '', area: '' });
      loadTickets(); // Refresh the list
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      await showAlert('Error al crear el ticket');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', maxWidth: '1200px', margin: '0 auto', alignItems: 'start' }} className="user-dashboard-grid">
      
      {/* Left Column: My Tickets */}
      <div style={{ gridColumn: '1 / span 2' }} className="tickets-column">
        <h2 style={{ marginBottom: '1.5rem', color: '#fff', fontSize: '1.5rem', fontWeight: 600 }}>Mis Tickets</h2>
        
        {tickets.length === 0 ? (
          <div style={{ padding: '2rem', background: '#1a1a1a', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-secondary)' }}>No has registrado tickets aún.</p>
          </div>
        ) : (
          tickets.map(ticket => (
            <UserTicketCard key={ticket.id} ticket={ticket} />
          ))
        )}
      </div>

      {/* Right Column: Submit New Ticket */}
      <div style={{ 
        background: '#1a1a1a', 
        borderRadius: '12px', 
        padding: '1.5rem',
        border: '1px solid rgba(255,255,255,0.05)',
        position: 'sticky',
        top: '2rem'
      }}>
        <h2 style={{ marginBottom: '1.5rem', color: '#fff', fontSize: '1.2rem', fontWeight: 600 }}>Enviar Nuevo Ticket</h2>
        
        {success ? (
          <div className="fade-in" style={{ textAlign: 'center', padding: '2rem 1rem' }}>
            <CheckCircle size={48} style={{ color: 'var(--success)', margin: '0 auto 1rem' }} />
            <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>¡Enviado!</h3>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="fade-in">
            <div style={{ marginBottom: '1.2rem' }}>
              <label style={{ fontSize: '0.85rem', color: '#aaa', marginBottom: '0.5rem', display: 'block' }}>Categoría</label>
              <select 
                value={formData.categoria}
                onChange={(e) => setFormData({...formData, categoria: e.target.value})}
                style={{ 
                  width: '100%', 
                  background: '#121212', 
                  border: '1px solid rgba(255,255,255,0.1)', 
                  borderRadius: '6px',
                  color: '#fff',
                  fontSize: '0.9rem', 
                  padding: '0.75rem',
                  outline: 'none',
                  transition: 'border-color 0.2s',
                  appearance: 'none'
                }}
              >
                {categorias.map(cat => (
                  <option key={cat.id} value={cat.nombre}>{cat.nombre}</option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: '1.2rem' }}>
              <label style={{ fontSize: '0.85rem', color: '#aaa', marginBottom: '0.5rem', display: 'block' }}>Título</label>
              <input 
                type="text" 
                placeholder="Ej. No puedo acceder al correo"
                value={formData.problema}
                onChange={(e) => setFormData({...formData, problema: e.target.value})}
                required
                style={{ 
                  width: '100%', 
                  background: '#121212', 
                  border: '1px solid rgba(255,255,255,0.1)', 
                  borderRadius: '6px',
                  color: '#fff',
                  fontSize: '0.9rem', 
                  padding: '0.75rem',
                  outline: 'none',
                  transition: 'border-color 0.2s'
                }}
              />
            </div>

            <div style={{ marginBottom: '1.2rem' }}>
              <label style={{ fontSize: '0.85rem', color: '#aaa', marginBottom: '0.5rem', display: 'block' }}>Descripción</label>
              <textarea 
                placeholder="Describe el problema a detalle..."
                value={formData.descripcion}
                onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
                required
                style={{ 
                  width: '100%', 
                  background: '#121212', 
                  border: '1px solid rgba(255,255,255,0.1)', 
                  borderRadius: '6px',
                  color: '#fff',
                  fontSize: '0.9rem', 
                  padding: '0.75rem', 
                  minHeight: '120px',
                  outline: 'none',
                  resize: 'vertical'
                }}
              />
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ fontSize: '0.85rem', color: '#aaa', marginBottom: '0.5rem', display: 'block' }}>Tu Área</label>
              <input 
                type="text" 
                placeholder="Ej. Ingeniería, Compras..."
                value={formData.area}
                onChange={(e) => setFormData({...formData, area: e.target.value})}
                required
                style={{ 
                  width: '100%', 
                  background: '#121212', 
                  border: '1px solid rgba(255,255,255,0.1)', 
                  borderRadius: '6px',
                  color: '#fff',
                  fontSize: '0.9rem', 
                  padding: '0.75rem',
                  outline: 'none'
                }}
              />
            </div>

            <button type="submit" style={{ 
              width: '100%', 
              padding: '0.75rem', 
              fontSize: '0.95rem',
              fontWeight: 500,
              background: '#444', /* Dark gray button like screenshot */
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '0.5rem',
              cursor: 'pointer',
              transition: 'background 0.2s'
            }} 
            disabled={loading}
            onMouseOver={(e) => e.currentTarget.style.background = '#555'}
            onMouseOut={(e) => e.currentTarget.style.background = '#444'}
            >
              <Send size={16} />
              {loading ? 'Enviando...' : 'Enviar Ticket'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
// Trigger Vite HMR
