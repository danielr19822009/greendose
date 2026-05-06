import React, { useState, useEffect } from 'react';
import api from '../services/api';

const OperatorDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await api.get('/api/orders/operator-orders');
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (orderId, status) => {
    try {
      await api.put(`/api/orders/${orderId}/status`, { status });
      fetchOrders();
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Error al actualizar el estado');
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

  const stats = {
    total: orders.length,
    assigned: orders.filter(o => o.status === 'assigned').length,
    inProgress: orders.filter(o => o.status === 'in_progress').length,
    delivered: orders.filter(o => o.status === 'delivered').length
  };

  return (
    <div>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <i className="fas fa-truck" style={{ color: '#10b981' }}></i>
          Panel de Domiciliarios
        </h1>
        <p style={{ color: '#6b7280', marginTop: '8px' }}>
          Gestiona tus entregas y contacta a tus clientes
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px', marginBottom: '32px' }}>
        <div className="stat-card blue">
          <h3>Total Asignados</h3>
          <p>{stats.total}</p>
        </div>
        <div className="stat-card yellow">
          <h3>Pendientes</h3>
          <p>{stats.assigned}</p>
        </div>
        <div className="stat-card purple">
          <h3>En Camino</h3>
          <p>{stats.inProgress}</p>
        </div>
        <div className="stat-card green">
          <h3>Entregados</h3>
          <p>{stats.delivered}</p>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: 0 }}>
            <i className="fas fa-list"></i> Pedidos Asignados
          </h2>
          
          <div style={{ display: 'flex', gap: '8px' }}>
            <button 
              className={`btn ${filter === 'all' ? 'btn-primary' : ''}`}
              onClick={() => setFilter('all')}
              style={{ background: filter === 'all' ? undefined : '#e5e7eb', color: filter === 'all' ? undefined : '#374151' }}
            >
              Todos
            </button>
            <button 
              className={`btn ${filter === 'assigned' ? 'btn-primary' : ''}`}
              onClick={() => setFilter('assigned')}
              style={{ background: filter === 'assigned' ? undefined : '#e5e7eb', color: filter === 'assigned' ? undefined : '#374151' }}
            >
              Pendientes
            </button>
            <button 
              className={`btn ${filter === 'in_progress' ? 'btn-primary' : ''}`}
              onClick={() => setFilter('in_progress')}
              style={{ background: filter === 'in_progress' ? undefined : '#e5e7eb', color: filter === 'in_progress' ? undefined : '#374151' }}
            >
              En Camino
            </button>
            <button 
              className={`btn ${filter === 'delivered' ? 'btn-primary' : ''}`}
              onClick={() => setFilter('delivered')}
              style={{ background: filter === 'delivered' ? undefined : '#e5e7eb', color: filter === 'delivered' ? undefined : '#374151' }}
            >
              Entregados
            </button>
          </div>
        </div>
        
        {loading ? (
          <div className="loading">Cargando pedidos...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="empty-state">
            <i className="fas fa-truck"></i>
            <h3>No hay pedidos {filter !== 'all' ? 'en este estado' : 'asignados'}</h3>
            <p>Los pedidos que te asignen apareceran aqui</p>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Numero</th>
                <th>Cliente</th>
                <th>Telefono</th>
                <th>Direccion</th>
                <th>Fecha</th>
                <th>Franja</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id}>
                  <td><strong>{order.order_number}</strong></td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <i className="fas fa-user" style={{ color: '#6b7280' }}></i>
                      {order.client_name}
                    </div>
                  </td>
                  <td>
                    <a href={`tel:${order.client_phone}`} style={{ color: '#2563eb', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <i className="fas fa-phone"></i>
                      {order.client_phone}
                    </a>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <i className="fas fa-map-marker-alt" style={{ color: '#ef4444' }}></i>
                      <span style={{ maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{order.delivery_address}</span>
                    </div>
                  </td>
                  <td>
                    <i className="fas fa-calendar" style={{ color: '#6b7280', marginRight: '6px' }}></i>
                    {order.delivery_date ? new Date(order.delivery_date).toLocaleDateString() : 'N/A'}
                  </td>
                  <td>
                    <span style={{ background: '#e0e7ff', color: '#3730a3', padding: '4px 10px', borderRadius: '6px', fontSize: '13px' }}>
                      {order.delivery_schedule || 'N/A'}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge status-${order.status}`}>
                      {getStatusLabel(order.status)}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {order.status === 'assigned' && (
                        <button
                          onClick={() => updateStatus(order.id, 'in_progress')}
                          className="btn btn-sm btn-warning"
                        >
                          <i className="fas fa-play"></i> Iniciar
                        </button>
                      )}
                      {order.status === 'in_progress' && (
                        <button
                          onClick={() => updateStatus(order.id, 'delivered')}
                          className="btn btn-sm btn-success"
                        >
                          <i className="fas fa-check"></i> Entregar
                        </button>
                      )}
                    </div>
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

export default OperatorDashboard;