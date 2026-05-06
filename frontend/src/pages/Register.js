import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Register = () => {
  const [formData, setFormData] = useState({
    cedula: '',
    name: '',
    email: '',
    phone: '',
    address: '',
    role: 'client'
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const data = await register(formData);
      setSuccess('Registro exitoso. Redirigiendo...');
      setTimeout(() => {
        navigate(`/${data.user.role}`);
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al registrarse');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '500px', margin: '40px auto', padding: '0 20px' }}>
      <div className="card">
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <i className="fas fa-leaf" style={{ fontSize: '48px', color: '#10b981' }}></i>
          <h2 style={{ margin: '16px 0 0 0', color: '#1f2937' }}>Registro de Usuario</h2>
          <p style={{ color: '#6b7280', margin: '8px 0 0 0' }}>Crea tu cuenta para realizar pedidos</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label><i className="fas fa-id-card"></i> Cedula *</label>
            <input type="text" name="cedula" value={formData.cedula} onChange={handleChange} required placeholder="Ej: 12345678" />
          </div>
          
          <div className="form-group">
            <label><i className="fas fa-user"></i> Nombre Completo *</label>
            <input type="text" name="name" value={formData.name} onChange={handleChange} required placeholder="Tu nombre completo" />
          </div>
          
          <div className="form-grid">
            <div className="form-group">
              <label><i className="fas fa-envelope"></i> Email</label>
              <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="correo@ejemplo.com" />
            </div>
            
            <div className="form-group">
              <label><i className="fas fa-phone"></i> Telefono *</label>
              <input type="tel" name="phone" value={formData.phone} onChange={handleChange} required placeholder="3001234567" />
            </div>
          </div>
          
          <div className="form-group">
            <label><i className="fas fa-map-marker-alt"></i> Direccion *</label>
            <textarea 
              name="address" 
              value={formData.address} 
              onChange={handleChange} 
              rows="3" 
              required 
              placeholder="Direccion completa de entrega"
              style={{ resize: 'vertical' }}
            />
          </div>
          
          {error && <div className="error-message"><i className="fas fa-exclamation-circle"></i> {error}</div>}
          {success && <div className="success-message"><i className="fas fa-check-circle"></i> {success}</div>}
          
          <button type="submit" className="btn btn-success" style={{ width: '100%', fontSize: '16px', padding: '16px' }} disabled={loading}>
            {loading ? (
              <><i className="fas fa-spinner fa-spin"></i> Registrando...</>
            ) : (
              <><i className="fas fa-user-plus"></i> Crear Cuenta</>
            )}
          </button>
        </form>
        
        <p style={{ textAlign: 'center', marginTop: '24px', color: '#6b7280' }}>
          ¿Ya tienes cuenta? <a href="/login" style={{ color: '#2563eb', fontWeight: '600' }}>Inicia Sesion</a>
        </p>
      </div>
    </div>
  );
};

export default Register;