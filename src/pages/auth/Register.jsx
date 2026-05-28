import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../services/api';

const Register = () => {
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('client');
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const fullName = `${firstName} ${lastName}`.trim();

    try {
      await api.register(fullName, email, password, role, phone);
      // Tras registrar con éxito, la API inicia sesión automáticamente y guarda el token.
      // Redirigir según el rol
      if (role === 'owner') {
        navigate('/owner/dashboard');
      } else {
        navigate('/client/dashboard');
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error al crear la cuenta. Inténtalo de nuevo.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-light">
      <div className="max-w-4xl w-full flex bg-white rounded-2xl shadow-lg overflow-hidden flex-row-reverse">
        
        {/* Form Section */}
        <div className="w-full lg:w-1/2 p-8 sm:p-12">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-primary">Crear Cuenta</h2>
            <p className="text-gray-dark mt-2">Únete a SportReserve hoy mismo</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm mb-6 flex items-center gap-2">
              <i className="bi bi-exclamation-triangle-fill"></i>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-5">
            {/* Role Selection */}
            <div className="flex gap-4 mb-6">
              <button
                type="button"
                onClick={() => setRole('client')}
                className={`flex-1 py-3 rounded-xl border-2 transition-all ${role === 'client' ? 'border-secondary bg-secondary/5 text-secondary font-bold' : 'border-gray-light text-gray-dark hover:border-gray'}`}
              >
                <i className="bi bi-person text-xl block mb-1"></i>
                Deportista
              </button>
              <button
                type="button"
                onClick={() => setRole('owner')}
                className={`flex-1 py-3 rounded-xl border-2 transition-all ${role === 'owner' ? 'border-secondary bg-secondary/5 text-secondary font-bold' : 'border-gray-light text-gray-dark hover:border-gray'}`}
              >
                <i className="bi bi-building text-xl block mb-1"></i>
                Dueño de Cancha
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-primary mb-1">Nombre</label>
                <input 
                  type="text" 
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="input-field" 
                  placeholder="Juan" 
                  required 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-primary mb-1">Apellido</label>
                <input 
                  type="text" 
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="input-field" 
                  placeholder="Pérez" 
                  required 
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-primary mb-1">Teléfono</label>
              <input 
                type="tel" 
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="input-field" 
                placeholder="+57 300 123 4567" 
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-primary mb-1">Correo Electrónico</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field" 
                placeholder="ejemplo@correo.com" 
                required 
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-primary mb-1">Contraseña</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field" 
                placeholder="••••••••" 
                required 
              />
            </div>

            <div className="flex items-start">
              <input id="terms" type="checkbox" className="h-4 w-4 mt-1 text-secondary focus:ring-secondary border-gray rounded" required />
              <label htmlFor="terms" className="ml-2 block text-sm text-gray-dark">
                Acepto los <a href="#" className="text-secondary hover:underline">Términos y Condiciones</a> y la <a href="#" className="text-secondary hover:underline">Política de Privacidad</a>
              </label>
            </div>

            <button type="submit" disabled={isLoading} className="w-full btn-primary py-3 mt-4 text-lg flex items-center justify-center gap-2">
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Registrando...
                </>
              ) : (
                'Registrarse'
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-dark">
            ¿Ya tienes una cuenta? <Link to="/login" className="font-semibold text-secondary hover:underline">Inicia Sesión</Link>
          </p>
        </div>

        {/* Image Section */}
        <div className="hidden lg:block w-1/2 relative bg-primary">
          <img 
            src="https://images.unsplash.com/photo-1526232761682-d26e03ac148e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" 
            alt="Registro" 
            className="w-full h-full object-cover opacity-80 mix-blend-overlay"
          />
          <div className="absolute inset-0 flex flex-col justify-center px-12 z-10 text-right">
            <h3 className="text-4xl font-bold text-white mb-4">La comunidad deportiva te espera.</h3>
            <p className="text-lg text-white/80">Únete a miles de deportistas que ya gestionan sus espacios y juegos a través de nosotros.</p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Register;
