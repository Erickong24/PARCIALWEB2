import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-primary text-gray-light py-12 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <i className="bi bi-dribbble text-2xl text-secondary"></i>
              <span className="font-bold text-xl text-white tracking-tight">SportReserve</span>
            </Link>
            <p className="text-gray text-sm">
              Tu plataforma de confianza para reservar las mejores canchas deportivas en la ciudad. Rápido, seguro y confiable.
            </p>
          </div>
          
          <div>
            <h4 className="text-white font-semibold mb-4">Enlaces Rápidos</h4>
            <ul className="space-y-2 text-sm text-gray">
              <li><Link to="/" className="hover:text-secondary transition-colors">Inicio</Link></li>
              <li><Link to="/courts" className="hover:text-secondary transition-colors">Buscar Canchas</Link></li>
              <li><Link to="/login" className="hover:text-secondary transition-colors">Iniciar Sesión</Link></li>
              <li><Link to="/register" className="hover:text-secondary transition-colors">Registrarse</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-white font-semibold mb-4">Soporte</h4>
            <ul className="space-y-2 text-sm text-gray">
              <li><a href="#" className="hover:text-secondary transition-colors">FAQ</a></li>
              <li><a href="#" className="hover:text-secondary transition-colors">Términos y Condiciones</a></li>
              <li><a href="#" className="hover:text-secondary transition-colors">Política de Privacidad</a></li>
              <li><a href="#" className="hover:text-secondary transition-colors">Contacto</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-white font-semibold mb-4">Síguenos</h4>
            <div className="flex space-x-4">
              <a href="#" className="w-10 h-10 rounded-full bg-primary-light flex items-center justify-center text-gray hover:bg-secondary hover:text-white transition-colors">
                <i className="bi bi-facebook"></i>
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-primary-light flex items-center justify-center text-gray hover:bg-secondary hover:text-white transition-colors">
                <i className="bi bi-instagram"></i>
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-primary-light flex items-center justify-center text-gray hover:bg-secondary hover:text-white transition-colors">
                <i className="bi bi-twitter-x"></i>
              </a>
            </div>
          </div>
        </div>
        
        <div className="border-t border-primary-light mt-12 pt-8 text-center text-sm text-gray">
          <p>&copy; {new Date().getFullYear()} SportReserve. Todos los derechos reservados.</p>
          <p className="mt-2 text-xs">Prototipo universitario - Diseño de Interfaces</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
