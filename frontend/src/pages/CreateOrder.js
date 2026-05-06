import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

const CreateOrder = () => {
  const { user } = useContext(AuthContext);
  const [medications, setMedications] = useState([]);
  const [orderItems, setOrderItems] = useState([{ medication_id: '', quantity: 1, unit_price: 0 }]);
  const [deliveryDate, setDeliveryDate] = useState('');
  const [deliverySchedule, setDeliverySchedule] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMedications();
  }, []);

  const fetchMedications = async () => {
    try {
      const response = await api.get('/api/medications');
      setMedications(response.data);
    } catch (error) {
      console.error('Error fetching medications:', error);
    }
  };

  const handleItemChange = (index, field, value) => {
    const items = [...orderItems];
    items[index][field] = value;
    
    if (field === 'medication_id') {
      const med = medications.find(m => m.id.toString() === value);
      if (med) {
        items[index].unit_price = parseFloat(med.price);
      }
    }
    
    setOrderItems(items);
  };

  const addItem = () => {
    setOrderItems([...orderItems, { medication_id: '', quantity: 1, unit_price: 0 }]);
  };

  const removeItem = (index) => {
    if (orderItems.length > 1) {
      const items = orderItems.filter((_, i) => i !== index);
      setOrderItems(items);
    }
  };

  const calculateTotal = () => {
    return orderItems.reduce((total, item) => {
      return total + (item.quantity * item.unit_price);
    }, 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const items = orderItems
      .filter(item => item.medication_id)
      .map(item => ({
        medication_id: parseInt(item.medication_id),
        quantity: parseInt(item.quantity),
        unit_price: parseFloat(item.unit_price)
      }));

    if (items.length === 0) {
      setError('Debe agregar al menos un producto');
      setLoading(false);
      return;
    }

    if (!deliveryDate || !deliverySchedule) {
      setError('Seleccione fecha y franja horaria');
      setLoading(false);
      return;
    }

    try {
      await api.post('/api/orders', {
        delivery_address: user.address,
        delivery_date: deliveryDate,
        delivery_schedule: deliverySchedule,
        notes,
        items
      });
      alert('Pedido creado exitosamente');
      window.location.href = '/client';
    } catch (err) {
      setError(err.response?.data?.error || 'Error al crear el pedido');
    } finally {
      setLoading(false);
    }
  };

  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  return (
    <div style={{ maxWidth: '900px', margin: '30px auto' }}>
      <div className="card">
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <i className="fas fa-plus-circle" style={{ color: '#10b981' }}></i>
          Nuevo Pedido
        </h2>
        
        <form onSubmit={handleSubmit}>
          <div style={{ background: '#f0fdf4', padding: '20px', borderRadius: '12px', marginBottom: '24px', border: '2px solid #d1fae5' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', color: '#065f46' }}>
              <i className="fas fa-map-marker-alt"></i> Direccion de Entrega
            </h3>
            <p style={{ margin: 0, color: '#374151' }}>{user?.address}</p>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label><i className="fas fa-calendar-alt"></i> Fecha de Entrega</label>
              <input
                type="date"
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
                min={getMinDate()}
                required
              />
            </div>
            
            <div className="form-group">
              <label><i className="fas fa-clock"></i> Franja Horaria</label>
              <select
                value={deliverySchedule}
                onChange={(e) => setDeliverySchedule(e.target.value)}
                required
              >
                <option value="">Seleccionar...</option>
                <option value="6:00 AM - 10:00 AM">6:00 AM - 10:00 AM</option>
                <option value="10:00 AM - 12:00 PM">10:00 AM - 12:00 PM</option>
                <option value="12:00 PM - 3:00 PM">12:00 PM - 3:00 PM</option>
                <option value="3:00 PM - 7:00 PM">3:00 PM - 7:00 PM</option>
              </select>
            </div>
          </div>

          <div style={{ marginTop: '32px' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
              <i className="fas fa-pills"></i> Productos
            </h3>
            
            {orderItems.map((item, index) => (
              <div key={index} style={{ 
                display: 'grid', 
                gridTemplateColumns: '2fr 1fr 1fr auto', 
                gap: '16px', 
                marginBottom: '16px',
                padding: '20px',
                background: '#f9fafb',
                borderRadius: '12px',
                alignItems: 'end'
              }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Producto</label>
                  <select
                    value={item.medication_id}
                    onChange={(e) => handleItemChange(index, 'medication_id', e.target.value)}
                    required
                  >
                    <option value="">Seleccionar...</option>
                    {medications.map(med => (
                      <option key={med.id} value={med.id}>
                        {med.name} - ${parseFloat(med.price).toLocaleString()}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Cantidad</label>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                    required
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Subtotal</label>
                  <div style={{ padding: '14px 16px', background: '#e5e7eb', borderRadius: '10px', fontWeight: '600' }}>
                    ${(item.quantity * item.unit_price).toLocaleString()}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(index)}
                  className="btn btn-danger"
                  style={{ marginBottom: 0 }}
                  disabled={orderItems.length === 1}
                >
                  <i className="fas fa-trash"></i>
                </button>
              </div>
            ))}

            <button type="button" onClick={addItem} className="btn btn-primary" style={{ marginTop: '8px' }}>
              <i className="fas fa-plus"></i> Agregar Producto
            </button>
          </div>

          <div className="form-group" style={{ marginTop: '24px' }}>
            <label><i className="fas fa-comment"></i> Notas Adicionales (opcional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows="3"
              placeholder="Instrucciones especiales para la entrega..."
              style={{ resize: 'vertical' }}
            />
          </div>

          <div style={{ 
            background: 'linear-gradient(135deg, #1f2937 0%, #111827 100%)', 
            padding: '24px', 
            borderRadius: '12px', 
            marginTop: '24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div>
              <h3 style={{ color: '#9ca3af', margin: 0, fontSize: '14px' }}>Total a Pagar</h3>
              <p style={{ color: 'white', fontSize: '36px', fontWeight: '700', margin: '8px 0 0 0' }}>
                ${calculateTotal().toLocaleString()}
              </p>
            </div>
            <button type="submit" className="btn btn-success" style={{ fontSize: '18px', padding: '16px 32px' }} disabled={loading}>
              {loading ? (
                <><i className="fas fa-spinner fa-spin"></i> Creando...</>
              ) : (
                <><i className="fas fa-check"></i> Confirmar Pedido</>
              )}
            </button>
          </div>

          {error && <div className="error-message" style={{ marginTop: '16px' }}>
            <i className="fas fa-exclamation-circle"></i> {error}
          </div>}
        </form>
      </div>
    </div>
  );
};

export default CreateOrder;