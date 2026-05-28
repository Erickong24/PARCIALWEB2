import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../services/api';

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('cliente@sportreserve.com');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const data = await api.login(email, password);
      // Redirigir según el rol devuelto por la base de datos
      if (data.user.role === 'admin') {
        navigate('/admin/dashboard');
      } else if (data.user.role === 'owner') {
        navigate('/owner/dashboard');
      } else {
        navigate('/client/dashboard');
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Correo o contraseña incorrectos.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-light">
      <div className="max-w-4xl w-full flex bg-white rounded-2xl shadow-lg overflow-hidden">
        
        {/* Form Section */}
        <div className="w-full lg:w-1/2 p-8 sm:p-12">
          <div className="text-center mb-10">
            <Link to="/" className="inline-flex items-center gap-2 mb-6">
              <i className="bi bi-dribbble text-3xl text-secondary"></i>
            </Link>
            <h2 className="text-3xl font-bold text-primary">Bienvenido de nuevo</h2>
            <p className="text-gray-dark mt-2">Inicia sesión en tu cuenta para continuar</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm mb-6 flex items-center gap-2">
              <i className="bi bi-exclamation-triangle-fill"></i>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-primary mb-2">Correo Electrónico</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <i className="bi bi-envelope text-gray"></i>
                </div>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field pl-10" 
                  placeholder="ejemplo@correo.com"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <label className="block text-sm font-medium text-primary">Contraseña</label>
                <a href="#" className="text-sm text-secondary hover:underline">¿Olvidaste tu contraseña?</a>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <i className="bi bi-lock text-gray"></i>
                </div>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pl-10" 
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <div className="flex items-center">
              <input id="remember-me" type="checkbox" className="h-4 w-4 text-secondary focus:ring-secondary border-gray rounded" />
              <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-dark">
                Recordarme
              </label>
            </div>

            <button type="submit" disabled={isLoading} className="w-full btn-primary py-3 text-lg flex items-center justify-center gap-2">
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Iniciando Sesión...
                </>
              ) : (
                'Iniciar Sesión'
              )}
            </button>
          </form>

          <div className="mt-8 text-center text-sm text-gray-dark">
            <p className="mb-4">Credenciales de prueba:</p>
            <div className="flex flex-wrap justify-center gap-2">
              <span className="bg-gray-light px-2 py-1 rounded text-xs">cliente@...</span>
              <span className="bg-gray-light px-2 py-1 rounded text-xs">admin@...</span>
              <span className="bg-gray-light px-2 py-1 rounded text-xs">owner@...</span>
            </div>
          </div>

          <p className="mt-8 text-center text-sm text-gray-dark">
            ¿No tienes una cuenta? <Link to="/register" className="font-semibold text-secondary hover:underline">Regístrate ahora</Link>
          </p>
        </div>

        {/* Image Section */}
        <div className="hidden lg:block w-1/2 relative bg-primary">
          <img 
            src="https://images.unsplash.com/photo-1574629810360-7efbb928ac81?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" 
            alt="Deportes" 
            className="w-full h-full object-cover opacity-80 mix-blend-overlay"
          />
          <div className="absolute inset-0 flex flex-col justify-center px-12 z-10">
            <h3 className="text-4xl font-bold text-white mb-4">Haz que suceda.</h3>
            <p className="text-lg text-white/80">Reserva tu espacio, reúne a tu equipo y disfruta del juego. Todo a un clic de distancia.</p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Login;
