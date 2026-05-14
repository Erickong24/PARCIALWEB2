import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const isHome = location.pathname === '/';

  return (
    <nav className={`fixed w-full z-50 transition-all duration-300 ${isHome ? 'bg-primary/95 backdrop-blur-md text-white' : 'bg-white text-primary shadow-sm'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2">
              <i className="bi bi-dribbble text-2xl text-secondary"></i>
              <span className="font-bold text-xl tracking-tight">SportReserve</span>
            </Link>
          </div>
          
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="hover:text-secondary transition-colors font-medium">Inicio</Link>
            <Link to="/courts" className="hover:text-secondary transition-colors font-medium">Canchas</Link>
            <Link to="/login" className="hover:text-secondary transition-colors font-medium">Iniciar Sesión</Link>
            <Link to="/register" className="btn-primary">Registrarse</Link>
          </div>

          <div className="md:hidden flex items-center">
            <button onClick={() => setIsOpen(!isOpen)} className="text-2xl focus:outline-none hover:text-secondary transition-colors">
              <i className={`bi ${isOpen ? 'bi-x-lg' : 'bi-list'}`}></i>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden bg-white text-primary shadow-lg absolute w-full">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <Link to="/" className="block px-3 py-2 rounded-md font-medium hover:bg-gray-light" onClick={() => setIsOpen(false)}>Inicio</Link>
            <Link to="/courts" className="block px-3 py-2 rounded-md font-medium hover:bg-gray-light" onClick={() => setIsOpen(false)}>Canchas</Link>
            <Link to="/login" className="block px-3 py-2 rounded-md font-medium hover:bg-gray-light" onClick={() => setIsOpen(false)}>Iniciar Sesión</Link>
            <Link to="/register" className="block px-3 py-2 rounded-md font-medium bg-secondary text-white mt-2" onClick={() => setIsOpen(false)}>Registrarse</Link>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
