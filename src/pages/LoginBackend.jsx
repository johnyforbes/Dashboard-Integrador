import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Lock, Mail, LogIn, User } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import LoadingSpinner from '../components/LoadingSpinner';

const LoginBackend = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validaciones
    if (!email || !password) {
      toast.error('Por favor completa todos los campos');
      return;
    }

    setLoading(true);

    try {
      const response = await login(email, password);
      
      if (response.success) {
        // La redirección se maneja automáticamente por el AuthContext
        // Pero podemos forzarla aquí también
        navigate('/notas');
      }
      // El toast ya se muestra en el AuthContext
    } catch (error) {
      toast.error('Error al iniciar sesión: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner text="Iniciando sesión..." />;

  return (
    <div className="container">
      <div className="row justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <div className="col-xl-10 col-lg-12 col-md-9">
          <div className="card o-hidden border-0 shadow-lg my-5">
            <div className="card-body p-0">
              <div className="row">
                <div className="col-lg-6 d-none d-lg-block bg-login-image" style={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'column',
                  color: 'white',
                  padding: '3rem'
                }}>
                  <User size={100} strokeWidth={1.5} />
                  <h2 className="mt-4">Sistema de Gestión Académica</h2>
                  <p className="text-center mt-3">Plataforma integrada para gestión de notas, estudiantes y docentes</p>
                </div>
                <div className="col-lg-6">
                  <div className="p-5">
                    <div className="text-center">
                      <h1 className="h4 text-gray-900 mb-4">¡Bienvenido de nuevo!</h1>
                      <p className="mb-4 text-muted">Inicia sesión con tu cuenta</p>
                    </div>
                    
                    <form className="user" onSubmit={handleSubmit}>
                      <div className="form-group mb-3">
                        <label className="form-label">
                          <Mail size={16} className="me-2" />
                          Correo Electrónico
                        </label>
                        <input
                          type="email"
                          className="form-control form-control-user"
                          placeholder="ejemplo@correo.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                        />
                      </div>
                      
                      <div className="form-group mb-4">
                        <label className="form-label">
                          <Lock size={16} className="me-2" />
                          Contraseña
                        </label>
                        <input
                          type="password"
                          className="form-control form-control-user"
                          placeholder="Contraseña"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                        />
                      </div>
                      
                      <button 
                        type="submit" 
                        className="btn btn-primary btn-user btn-block w-100"
                        disabled={loading}
                      >
                        <LogIn size={18} className="me-2" />
                        {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
                      </button>
                    </form>

                    <hr className="my-4" />
                    
                    <div className="text-center">
                      <a href="/registro" className="btn btn-link text-decoration-none">
                        ¿No tienes cuenta? Regístrate aquí
                      </a>
                    </div>
                    
                    <div className="text-center mt-2">
                      <small className="text-muted">
                        Sistema Académico - Backend Integrado
                      </small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginBackend;
