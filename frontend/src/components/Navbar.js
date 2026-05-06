import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import NotificationBell from './NotificationBell';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  const getRoleLabel = () => {
    const labels = { client: 'Cliente', operator: 'Domiciliario', admin: 'Administrador' };
    return labels[user.role] || user.role;
  };

  return (
    <nav className="navbar">
      <div className="container">
        <Link to={`/${user.role}`} className="logo">
          <i className="fas fa-leaf"></i>
          <span>GreenDose</span>
        </Link>
        <div className="navbar-nav">
          <Link to={`/${user.role}`}>
            <i className="fas fa-home"></i> Inicio
          </Link>
          {user.role === 'client' && (
            <Link to="/client/orders">
              <i className="fas fa-shopping-bag"></i> Mis Pedidos
            </Link>
          )}
          {user.role === 'operator' && (
            <Link to="/operator/orders">
              <i className="fas fa-truck"></i> Entregas
            </Link>
          )}
          {user.role === 'admin' && (
            <Link to="/admin/users">
              <i className="fas fa-users"></i> Usuarios
            </Link>
          )}
          <NotificationBell />
          <span style={{ color: '#d1d5db', fontSize: '14px' }}>
            <i className="fas fa-user"></i> {user.name} ({getRoleLabel()})
          </span>
          <button
            onClick={handleLogout}
            style={{
              background: 'transparent',
              border: '1px solid #6b7280',
              color: '#d1d5db',
              padding: '8px 16px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '500'
            }}
          >
            <i className="fas fa-sign-out-alt"></i> Salir
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;