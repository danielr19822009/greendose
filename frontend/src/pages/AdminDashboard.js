import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [operators, setOperators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    deliveredOrders: 0,
    totalClients: 0
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [ordersRes, operatorsRes] = await Promise.all([
        api.get('/api/orders/all'),
        api.get('/api/users?role=operator')
      ]);
      setOrders(ordersRes.data);
      setOperators(operatorsRes.data);
      
      setStats({
        totalOrders: ordersRes.data.length,
        pendingOrders: ordersRes.data.filter(o => o.status === 'pending').length,
        deliveredOrders: ordersRes.data.filter(o => o.status === 'delivered').length,
        activeOperators: ordersRes.data.filter(o => o.operator_id).length
      });
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const assignOperator = async (orderId, operatorId) => {
    try {
      await api.put(`/api/orders/${orderId}/assign`, { operator_id: parseInt(operatorId) });
      fetchData();
      alert('Operador asignado exitosamente');
    } catch (error) {
      console.error('Error assigning operator:', error);
      alert('Error al asignar operador');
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

  return (
    <div>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <i className="fas fa-cog" style={{ color: '#10b981' }}></i>
          Panel de Administracion
        </h1>
        <p style={{ color: '#6b7280', marginTop: '8px' }}>
          Gestiona pedidos, operadores y usuarios
        </p>
      </div>

      <div className="stats-grid">
        <div className="stat-card blue">
          <h3>Total Pedidos</h3>
          <p>{stats.totalOrders}</p>
        </div>
        <div className="stat-card yellow">
          <h3>Pendientes</h3>
          <p>{stats.pendingOrders}</p>
        </div>
        <div className="stat-card green">
          <h3>Entregados</h3>
          <p>{stats.deliveredOrders}</p>
        </div>
        <div className="stat-card purple">
          <h3>Asignados</h3>
          <p>{stats.activeOperators}</p>
        </div>
      </div>

      <div className="card">
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <i className="fas fa-shopping-bag"></i> Gestion de Pedidos
        </h2>
        
        {loading ? (
          <div className="loading">Cargando...</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Numero</th>
                <th>Cliente</th>
                <th>Estado</th>
                <th>Fecha</th>
                <th>Franja</th>
                <th>Operador</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td><strong>{order.order_number}</strong></td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <i className="fas fa-user" style={{ color: '#6b7280' }}></i>
                      {order.client_name}
                    </div>
                  </td>
                  <td>
                    <span className={`status-badge status-${order.status}`}>
                      {getStatusLabel(order.status)}
                    </span>
                  </td>
                  <td>
                    <i className="fas fa-calendar" style={{ color: '#6b7280', marginRight: '6px' }}></i>
                    {new Date(order.created_at).toLocaleDateString()}
                  </td>
                  <td>{order.delivery_schedule || 'N/A'}</td>
                  <td>
                    {order.operator_name ? (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <i className="fas fa-motorcycle" style={{ color: '#10b981' }}></i>
                        {order.operator_name}
                      </span>
                    ) : (
                      <span style={{ color: '#9ca3af' }}>No asignado</span>
                    )}
                  </td>
                  <td>
                    {order.status === 'pending' && (
                      <select
                        onChange={(e) => {
                          if (e.target.value) {
                            assignOperator(order.id, e.target.value);
                          }
                        }}
                        defaultValue=""
                        style={{ 
                          padding: '10px 14px', 
                          fontSize: '13px',
                          borderRadius: '8px',
                          border: '2px solid #e5e7eb',
                          cursor: 'pointer'
                        }}
                      >
                        <option value="" disabled>Asignar...</option>
                        {operators.map((op) => (
                          <option key={op.id} value={op.id}>
                            {op.name}
                          </option>
                        ))}
                      </select>
                    )}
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

export default AdminDashboard;