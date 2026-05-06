import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

const ClientDashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await api.get('/api/orders/my-orders');
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending: 'Pendiente',
      assigned: 'Asignado',
      in_progress: 'En Progreso',
      delivered: 'Entregado',
      cancelled: 'Cancelado'
    };
    return labels[status] || status;
  };

  const recentOrders = orders.slice(0, 3);

  return (
    <div>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <i className="fas fa-user-circle" style={{ color: '#10b981' }}></i>
          Bienvenido, {user?.name}
        </h1>
        <p style={{ color: '#6b7280', marginTop: '8px' }}>
          <i className="fas fa-map-marker-alt"></i> {user?.address}
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', marginBottom: '32px' }}>
        <div className="card" style={{ textAlign: 'center', padding: '32px' }}>
          <i className="fas fa-shopping-bag" style={{ fontSize: '48px', color: '#2563eb', marginBottom: '16px' }}></i>
          <h3 style={{ margin: '0 0 8px 0' }}>{orders.length}</h3>
          <p style={{ color: '#6b7280', margin: 0 }}>Pedidos Totales</p>
        </div>
        
        <div className="card" style={{ textAlign: 'center', padding: '32px' }}>
          <i className="fas fa-clock" style={{ fontSize: '48px', color: '#f59e0b', marginBottom: '16px' }}></i>
          <h3 style={{ margin: '0 0 8px 0' }}>
            {orders.filter(o => ['pending', 'assigned', 'in_progress'].includes(o.status)).length}
          </h3>
          <p style={{ color: '#6b7280', margin: 0 }}>En Proceso</p>
        </div>
        
        <div className="card" style={{ textAlign: 'center', padding: '32px' }}>
          <i className="fas fa-check-circle" style={{ fontSize: '48px', color: '#10b981', marginBottom: '16px' }}></i>
          <h3 style={{ margin: '0 0 8px 0' }}>
            {orders.filter(o => o.status === 'delivered').length}
          </h3>
          <p style={{ color: '#6b7280', margin: 0 }}>Entregados</p>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: 0 }}>
            <i className="fas fa-list"></i> Mis Pedidos Recientes
          </h2>
          <Link to="/client/new-order" className="btn btn-success">
            <i className="fas fa-plus"></i> Nuevo Pedido
          </Link>
        </div>
        
        {loading ? (
          <div className="loading">Cargando pedidos...</div>
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <i className="fas fa-box-open"></i>
            <h3>No tienes pedidos</h3>
            <p>Crea tu primer pedido de medicamentos</p>
            <Link to="/client/new-order" className="btn btn-primary" style={{ marginTop: '16px' }}>
              <i className="fas fa-plus"></i> Crear Pedido
            </Link>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th><i className="fas fa-hashtag"></i> Numero</th>
                <th><i className="fas fa-calendar"></i> Fecha</th>
                <th><i className="fas fa-map-marker-alt"></i> Direccion</th>
                <th><i className="fas fa-info-circle"></i> Estado</th>
                <th><i className="fas fa-dollar-sign"></i> Total</th>
                <th><i className="fas fa-cog"></i> Acciones</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr key={order.id}>
                  <td><strong>{order.order_number}</strong></td>
                  <td>{new Date(order.created_at).toLocaleDateString()}</td>
                  <td>{order.delivery_address}</td>
                  <td>
                    <span className={`status-badge status-${order.status}`}>
                      {getStatusLabel(order.status)}
                    </span>
                  </td>
                  <td><strong>${order.total_amount}</strong></td>
                  <td>
                    <Link to={`/client/orders/${order.id}`} className="btn btn-sm btn-primary">
                      <i className="fas fa-eye"></i> Ver
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        
        {orders.length > 3 && (
          <div style={{ marginTop: '20px', textAlign: 'center' }}>
            <Link to="/client/orders" className="btn btn-primary">
              <i className="fas fa-list"></i> Ver Todos los Pedidos
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientDashboard;