import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const ClientOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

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

  const filteredOrders = filter === 'all' 
    ? orders 
    : orders.filter(o => o.status === filter);

  return (
    <div>
      <div className="page-header">
        <h1 style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <i className="fas fa-list" style={{ color: '#10b981' }}></i>
          Mis Pedidos
        </h1>
        <Link to="/client/new-order" className="btn btn-success">
          <i className="fas fa-plus"></i> Nuevo Pedido
        </Link>
      </div>

      <div className="card">
        <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
          {['all', 'pending', 'assigned', 'in_progress', 'delivered', 'cancelled'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`btn ${filter === f ? 'btn-primary' : ''}`}
              style={{ background: filter === f ? undefined : '#e5e7eb', color: filter === f ? undefined : '#374151' }}
            >
              {f === 'all' ? 'Todos' : getStatusLabel(f)}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="loading">Cargando...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="empty-state">
            <i className="fas fa-shopping-bag"></i>
            <h3>No hay pedidos</h3>
            <p>Crea tu primer pedido</p>
            <Link to="/client/new-order" className="btn btn-primary" style={{ marginTop: '16px' }}>
              <i className="fas fa-plus"></i> Crear Pedido
            </Link>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Numero</th>
                <th>Fecha</th>
                <th>Direccion</th>
                <th>Franja</th>
                <th>Estado</th>
                <th>Total</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id}>
                  <td><strong>{order.order_number}</strong></td>
                  <td>{new Date(order.created_at).toLocaleDateString()}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <i className="fas fa-map-marker-alt" style={{ color: '#ef4444' }}></i>
                      {order.delivery_address.substring(0, 40)}...
                    </div>
                  </td>
                  <td>{order.delivery_schedule || 'N/A'}</td>
                  <td>
                    <span className={`status-badge status-${order.status}`}>
                      {getStatusLabel(order.status)}
                    </span>
                  </td>
                  <td><strong>${parseFloat(order.total_amount).toLocaleString()}</strong></td>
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
      </div>
    </div>
  );
};

export default ClientOrders;