import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { api } from '../../services/api';

const Sidebar = ({ role, isOpen, setIsOpen }) => {
  const navigate = useNavigate();
  
  // Obtener usuario real desde la sesión
  const dbUser = api.getCurrentUser();
  const currentUser = dbUser || {
    name: role === 'admin' ? 'Admin Principal' : role === 'owner' ? 'Carlos Dueño' : 'Juan Pérez',
    avatar: `https://ui-avatars.com/api/?name=${role === 'admin' ? 'Admin+Principal' : role === 'owner' ? 'Carlos+Dueno' : 'Juan+Perez'}&background=${role === 'admin' ? '10b981' : role === 'owner' ? 'f59e0b' : '0D8ABC'}&color=fff`,
    role: role
  };

  const getLinks = () => {
    switch(role) {
      case 'admin':
        return [
          { path: '/admin/dashboard', icon: 'bi-grid-1x2', label: 'Dashboard' },
          { path: '/admin/users', icon: 'bi-people', label: 'Usuarios' },
          { path: '/admin/courts', icon: 'bi-geo-alt', label: 'Canchas' },
          { path: '/admin/reports', icon: 'bi-graph-up', label: 'Reportes' },
        ];
      case 'owner':
        return [
          { path: '/owner/dashboard', icon: 'bi-grid-1x2', label: 'Dashboard' },
          { path: '/owner/my-courts', icon: 'bi-house-door', label: 'Mis Canchas' },
          { path: '/owner/reservations', icon: 'bi-calendar-check', label: 'Reservas' },
          { path: '/owner/earnings', icon: 'bi-wallet2', label: 'Ingresos' },
        ];
      case 'client':
      default:
        return [
          { path: '/client/dashboard', icon: 'bi-grid-1x2', label: 'Mi Panel' },
          { path: '/client/reservations', icon: 'bi-calendar-event', label: 'Mis Reservas' },
          { path: '/client/profile', icon: 'bi-person', label: 'Perfil' },
          { path: '/courts', icon: 'bi-search', label: 'Buscar Cancha' },
        ];
    }
  };

  const handleLogout = () => {
    api.logout();
    navigate('/login');
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-primary/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 h-screen w-64 bg-white border-r border-gray-light z-50 transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} flex flex-col`}>
        
        {/* Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-gray-light">
          <div className="flex items-center gap-2 text-primary font-bold text-xl">
            <i className="bi bi-dribbble text-secondary"></i>
            <span>SportReserve</span>
          </div>
          <button className="lg:hidden text-gray-dark hover:text-primary" onClick={() => setIsOpen(false)}>
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        {/* User Info */}
        <div className="p-6 flex flex-col items-center border-b border-gray-light">
          <img src={currentUser.avatar} alt="Avatar" className="w-20 h-20 rounded-full shadow-md mb-3 border-2 border-white" />
          <h3 className="font-semibold text-primary">{currentUser.name}</h3>
          <span className="text-xs text-gray-dark bg-gray-light px-2 py-1 rounded-full mt-1 uppercase tracking-wider">{role}</span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {getLinks().map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) => 
                `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  isActive 
                  ? 'bg-secondary/10 text-secondary font-medium' 
                  : 'text-gray-dark hover:bg-gray-light hover:text-primary'
                }`
              }
              onClick={() => setIsOpen(false)}
            >
              <i className={`bi ${link.icon} text-lg`}></i>
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Footer actions */}
        <div className="p-4 border-t border-gray-light">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl transition-colors font-medium"
          >
            <i className="bi bi-box-arrow-right text-lg"></i>
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
