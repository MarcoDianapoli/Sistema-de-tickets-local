import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Home, BarChart2, Archive, Settings } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={{ 
      background: 'rgba(20, 20, 20, 0.8)', 
      backdropFilter: 'blur(10px)',
      borderBottom: '1px solid var(--glass-border)',
      padding: '1rem 2rem',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <h2 style={{ color: 'var(--accent-color)', margin: 0, fontSize: '1.5rem', fontWeight: 700 }}>Ticketspro</h2>
          
          <div style={{ display: 'flex', gap: '1rem' }}>
            <Link to={user?.role === 'admin' ? '/admin-dashboard' : '/user-dashboard'} className="btn btn-ghost">
              <Home size={18} /> Inicio
            </Link>

            <Link to="/user-dashboard" className="btn btn-ghost">
              <span style={{ fontSize: '1.2rem', marginRight: '0.2rem' }}>+</span> Nuevo Ticket
            </Link>
            
            {user?.role === 'admin' && (
              <>
                <Link to="/stats" className="btn btn-ghost">
                  <BarChart2 size={18} /> Estadísticas
                </Link>
                <Link to="/admin-history" className="btn btn-ghost">
                  <Archive size={18} /> Historial
                </Link>
                <Link to="/settings" className="btn btn-ghost" style={{ padding: '0.5rem', borderRadius: '50%' }}>
                  <Settings size={20} />
                </Link>
              </>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Hola,</span>
            <span style={{ fontWeight: 600 }}>{user?.nombre}</span>
            <span className="badge" style={{ background: 'rgba(255,255,255,0.1)', marginLeft: '0.5rem' }}>{user?.role}</span>
          </div>
          
          <button onClick={handleLogout} className="btn btn-secondary">
            <LogOut size={16} /> Salir
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
