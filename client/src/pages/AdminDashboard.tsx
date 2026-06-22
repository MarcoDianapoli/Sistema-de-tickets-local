import React, { useEffect, useState } from 'react';
import { fetchTickets } from '../services/api';
import { useSocket } from '../context/SocketContext';
import AdminTicketCard from '../components/AdminTicketCard';
import { playTicketSound } from '../utils/sounds';

const AdminDashboard = () => {
  const [tickets, setTickets] = useState([]);
  const socket = useSocket();

  useEffect(() => {
    const loadTickets = async () => {
      try {
        const data = await fetchTickets();
        setTickets(data);
      } catch (error) {
        console.error(error);
      }
    };
    loadTickets();
  }, []);

  useEffect(() => {
    if (!socket) return;

    const handleTicketCreated = (newTicket) => {
      setTickets((prev) => [newTicket, ...prev]);
      playTicketSound();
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

  // Filter out completely closed tickets to match the "All Active Tickets" screenshot
  const activeTickets = tickets.filter(t => t.bit !== 2);

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', width: '100%' }}>
      <h2 style={{ marginBottom: '2rem', fontSize: '1.4rem', color: '#fff', fontWeight: 600 }}>All Active Tickets (Admin)</h2>
      
      <div>
        {activeTickets.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)' }}>No active tickets found.</p>
        ) : (
          activeTickets.map(ticket => (
            <AdminTicketCard key={ticket.id} ticket={ticket} />
          ))
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
