import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    cedula: '',
    name: '',
    email: '',
    phone: '',
    address: '',
    role: 'client'
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/api/users');
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/auth/register', formData);
      setShowForm(false);
      setFormData({ cedula: '', name: '', email: '', phone: '', address: '', role: 'client' });
      fetchUsers();
      alert('Usuario creado exitosamente');
    } catch (error) {
      alert(error.response?.data?.error || 'Error al crear usuario');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Está seguro de eliminar este usuario?')) {
      try {
        await api.delete(`/api/users/${id}`);
        fetchUsers();
      } catch (error) {
        alert('Error al eliminar usuario');
      }
    }
  };

  const getRoleLabel = (role) => {
    const labels = { client: 'Cliente', operator: 'Domiciliario', admin: 'Admin' };
    return labels[role] || role;
  };

  const getRoleIcon = (role) => {
    const icons = { client: 'fa-user', operator: 'fa-motorcycle', admin: 'fa-user-shield' };
    return icons[role] || 'fa-user';
  };

  return (
    <div>
      <div className="page-header">
        <h1 style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <i className="fas fa-users" style={{ color: '#10b981' }}></i>
          Gestion de Usuarios
        </h1>
        <button onClick={() => setShowForm(!showForm)} className="btn btn-primary">
          <i className={`fas ${showForm ? 'fa-times' : 'fa-user-plus'}`}></i>
          {showForm ? 'Cancelar' : 'Nuevo Usuario'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: '24px' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <i className="fas fa-user-plus"></i> Crear Usuario
          </h3>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label><i className="fas fa-id-card"></i> Cedula</label>
                <input type="text" value={formData.cedula} onChange={(e) => setFormData({...formData, cedula: e.target.value})} required />
              </div>
              <div className="form-group">
                <label><i className="fas fa-user"></i> Nombre</label>
                <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
              </div>
              <div className="form-group">
                <label><i className="fas fa-envelope"></i> Email</label>
                <input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
              </div>
              <div className="form-group">
                <label><i className="fas fa-phone"></i> Telefono</label>
                <input type="tel" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} required />
              </div>
              <div className="form-group full-width">
                <label><i className="fas fa-map-marker-alt"></i> Direccion</label>
                <input type="text" value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} required />
              </div>
              <div className="form-group">
                <label><i className="fas fa-user-tag"></i> Rol</label>
                <select value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})}>
                  <option value="client">Cliente</option>
                  <option value="operator">Domiciliario</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>
            </div>
            <button type="submit" className="btn btn-success">
              <i className="fas fa-save"></i> Crear Usuario
            </button>
          </form>
        </div>
      )}

      <div className="card">
        {loading ? (
          <div className="loading">Cargando...</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Usuario</th>
                <th>Cedula</th>
                <th>Email</th>
                <th>Telefono</th>
                <th>Rol</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <i className={`fas ${getRoleIcon(user.role)}`} style={{ 
                        color: user.role === 'admin' ? '#8b5cf6' : user.role === 'operator' ? '#10b981' : '#6b7280',
                        fontSize: '18px'
                      }}></i>
                      <strong>{user.name}</strong>
                    </div>
                  </td>
                  <td>{user.cedula}</td>
                  <td>{user.email || '-'}</td>
                  <td>{user.phone}</td>
                  <td>
                    <span className={`status-badge ${user.role === 'admin' ? 'status-in_progress' : user.role === 'operator' ? 'status-delivered' : 'status-pending'}`}>
                      {getRoleLabel(user.role)}
                    </span>
                  </td>
                  <td>
                    <button onClick={() => handleDelete(user.id)} className="btn btn-sm btn-danger">
                      <i className="fas fa-trash"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminUsers;