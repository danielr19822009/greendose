import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';

const OrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const fetchOrder = async () => {
    try {
      const response = await api.get(`/api/orders/${id}`);
      setOrder(response.data);
    } catch (error) {
      console.error('Error fetching order:', error);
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

  if (loading) return <div className="loading">Cargando...</div>;
  if (!order) return <div className="error-message">Pedido no encontrado</div>;

  return (
    <div style={{ maxWidth: '900px', margin: '30px auto' }}>
      <button onClick={() => navigate(-1)} className="btn btn-primary" style={{ marginBottom: '24px' }}>
        <i className="fas fa-arrow-left"></i> Volver
      </button>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: 0 }}>
              <i className="fas fa-shopping-bag" style={{ color: '#10b981' }}></i>
              Pedido #{order.order_number}
            </h2>
            <p style={{ color: '#6b7280', marginTop: '8px' }}>
              Creado el {new Date(order.created_at).toLocaleString()}
            </p>
          </div>
          <span className={`status-badge status-${order.status}`} style={{ fontSize: '16px', padding: '10px 20px' }}>
            {getStatusLabel(order.status)}
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '32px', marginBottom: '32px' }}>
          <div style={{ padding: '24px', background: '#f9fafb', borderRadius: '12px' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', color: '#374151' }}>
              <i className="fas fa-info-circle" style={{ color: '#2563eb' }}></i> Informacion del Pedido
            </h3>
            <div style={{ display: 'grid', gap: '12px' }}>
              <div>
                <span style={{ color: '#6b7280', fontSize: '13px' }}>Fecha de Entrega</span>
                <p style={{ margin: '4px 0 0 0', fontWeight: '600' }}>
                  {order.delivery_date ? new Date(order.delivery_date).toLocaleDateString() : 'No especificada'}
                </p>
              </div>
              <div>
                <span style={{ color: '#6b7280', fontSize: '13px' }}>Franja Horaria</span>
                <p style={{ margin: '4px 0 0 0', fontWeight: '600' }}>
                  <i className="fas fa-clock" style={{ color: '#f59e0b', marginRight: '6px' }}></i>
                  {order.delivery_schedule || 'No especificada'}
                </p>
              </div>
              {order.notes && (
                <div>
                  <span style={{ color: '#6b7280', fontSize: '13px' }}>Notas</span>
                  <p style={{ margin: '4px 0 0 0', fontWeight: '600' }}>{order.notes}</p>
                </div>
              )}
            </div>
          </div>

          <div style={{ padding: '24px', background: '#f9fafb', borderRadius: '12px' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', color: '#374151' }}>
              <i className="fas fa-map-marker-alt" style={{ color: '#ef4444' }}></i> Datos de Entrega
            </h3>
            <div style={{ display: 'grid', gap: '12px' }}>
              <div>
                <span style={{ color: '#6b7280', fontSize: '13px' }}>Direccion</span>
                <p style={{ margin: '4px 0 0 0', fontWeight: '600' }}>{order.delivery_address}</p>
              </div>
              {order.client_name && (
                <div>
                  <span style={{ color: '#6b7280', fontSize: '13px' }}>Cliente</span>
                  <p style={{ margin: '4px 0 0 0', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <i className="fas fa-user"></i> {order.client_name}
                  </p>
                </div>
              )}
              {order.client_phone && (
                <div>
                  <span style={{ color: '#6b7280', fontSize: '13px' }}>Telefono</span>
                  <p style={{ margin: '4px 0 0 0', fontWeight: '600' }}>
                    <a href={`tel:${order.client_phone}`} style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#2563eb' }}>
                      <i className="fas fa-phone"></i> {order.client_phone}
                    </a>
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
          <i className="fas fa-list"></i> Productos Solicitados
        </h3>
        
        <table className="table">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Dosis</th>
              <th>Cantidad</th>
              <th>Precio Unit.</th>
              <th>Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {order.items && order.items.map((item, index) => (
              <tr key={index}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <i className="fas fa-pills" style={{ color: '#10b981' }}></i>
                    {item.medication_name}
                  </div>
                </td>
                <td>{item.dosage || 'N/A'}</td>
                <td>{item.quantity}</td>
                <td>${parseFloat(item.unit_price).toLocaleString()}</td>
                <td><strong>${parseFloat(item.subtotal).toLocaleString()}</strong></td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan="4" style={{ textAlign: 'right', fontSize: '18px' }}><strong>Total:</strong></td>
              <td style={{ fontSize: '22px', color: '#10b981' }}>
                <strong>${parseFloat(order.total_amount).toLocaleString()}</strong>
              </td>
            </tr>
          </tfoot>
        </table>

        {order.operator_name && (
          <div style={{ marginTop: '32px', padding: '24px', background: '#f0fdf4', borderRadius: '12px', border: '2px solid #d1fae5' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', color: '#065f46' }}>
              <i className="fas fa-motorcycle"></i> Domiciliario Asignado
            </h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <i className="fas fa-user-circle" style={{ fontSize: '32px', color: '#10b981' }}></i>
              <div>
                <p style={{ margin: 0, fontWeight: '600', fontSize: '18px' }}>{order.operator_name}</p>
                {order.operator_phone && (
                  <a href={`tel:${order.operator_phone}`} style={{ color: '#2563eb' }}>
                    <i className="fas fa-phone"></i> {order.operator_phone}
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderDetail;