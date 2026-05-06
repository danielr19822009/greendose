import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Login = () => {
  const [cedula, setCedula] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await login(cedula);
      navigate(`/${data.user.role}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al iniciar sesion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '450px', margin: '80px auto', padding: '0 20px' }}>
      <div className="card" style={{ textAlign: 'center' }}>
        <div style={{ marginBottom: '30px' }}>
          <i className="fas fa-leaf" style={{ fontSize: '64px', color: '#10b981' }}></i>
          <h1 style={{ margin: '16px 0 8px 0', color: '#1f2937', fontSize: '32px' }}>GreenDose</h1>
          <p style={{ color: '#6b7280', margin: 0 }}>Medicamentos cannábicos a domicilio</p>
        </div>
        
        <h2 style={{ marginBottom: '24px', color: '#374151' }}>Iniciar Sesion</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>
              <i className="fas fa-id-card"></i> Numero de Cedula
            </label>
            <input
              type="text"
              value={cedula}
              onChange={(e) => setCedula(e.target.value)}
              placeholder="Ingrese su numero de cedula"
              required
            />
          </div>
          
          {error && (
            <div className="error-message">
              <i className="fas fa-exclamation-circle"></i> {error}
            </div>
          )}
          
          <button type="submit" className="btn btn-success" style={{ width: '100%', fontSize: '16px', padding: '16px' }} disabled={loading}>
            {loading ? (
              <>
                <i className="fas fa-spinner fa-spin"></i> Ingresando...
              </>
            ) : (
              <>
                <i className="fas fa-sign-in-alt"></i> Ingresar
              </>
            )}
          </button>
        </form>
        
        <p style={{ marginTop: '24px', color: '#6b7280' }}>
          ¿No tienes cuenta? <a href="/register" style={{ color: '#2563eb', fontWeight: '600' }}>Registrate aqui</a>
        </p>
      </div>
    </div>
  );
};

export default Login;