import React, { useEffect, useState } from 'react';
import { fetchTickets, fetchCategorias } from '../services/api';
import { useSocket } from '../context/SocketContext';
import AdminTicketCard from '../components/AdminTicketCard';

const AdminHistory = () => {
  const [tickets, setTickets] = useState([]);
  const socket = useSocket();

  const [filterStatus, setFilterStatus] = useState('All');
  const [filterCategory, setFilterCategory] = useState('All');
  const [categorias, setCategorias] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [ticketsData, catsData] = await Promise.all([
          fetchTickets(),
          fetchCategorias()
        ]);
        setTickets(ticketsData);
        setCategorias(catsData);
      } catch (error) {
        console.error(error);
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    if (!socket) return;

    const handleTicketCreated = (newTicket) => {
      setTickets((prev) => [newTicket, ...prev]);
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
  }, [socket]);

  // Filter logic
  let displayedTickets = tickets;
  if (filterStatus !== 'All') {
    displayedTickets = displayedTickets.filter(t => String(t.bit) === filterStatus);
  }
  if (filterCategory !== 'All') {
    displayedTickets = displayedTickets.filter(t => t.categoria === filterCategory);
  }

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', width: '100%' }}>
      <h2 style={{ marginBottom: '2rem', fontSize: '1.4rem', color: '#fff', fontWeight: 600 }}>Historial de Tickets</h2>
      
      {/* Filters */}
      <div className="fade-in" style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.5rem', background: '#1a1a1a', padding: '1rem 1.5rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', color: '#aaa', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Filtrar por Estado</label>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={{ background: '#121212', border: '1px solid #333', color: '#fff', padding: '0.5rem', borderRadius: '4px', fontSize: '0.9rem', minWidth: '150px' }}>
            <option value="All">Todos los estados</option>
            <option value="0">Pendiente</option>
            <option value="1">En Proceso</option>
            <option value="2">Cerrado</option>
          </select>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', color: '#aaa', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Filtrar por Categoría</label>
          <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} style={{ background: '#121212', border: '1px solid #333', color: '#fff', padding: '0.5rem', borderRadius: '4px', fontSize: '0.9rem', minWidth: '150px' }}>
            <option value="All">Todas las categorías</option>
            {categorias.map(cat => (
              <option key={cat.id} value={cat.nombre}>{cat.nombre}</option>
            ))}
          </select>
        </div>
      </div>
      
      {/* Tickets List */}
      <div>
        {displayedTickets.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem', background: '#1a1a1a', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
            No se encontraron tickets.
          </p>
        ) : (
          displayedTickets.map(ticket => (
            <AdminTicketCard key={ticket.id} ticket={ticket} />
          ))
        )}
      </div>
    </div>
  );
};

export default AdminHistory;
