import React from 'react';
import { Link } from 'react-router-dom';
import { reservations } from '../../data/reservations';
import { courts } from '../../data/courts';

const ClientDashboard = () => {
  const clientReservations = reservations.filter(r => r.clientId === 1);
  const upcoming = clientReservations.filter(r => r.status === 'confirmed' || r.status === 'pending');
  const past = clientReservations.filter(r => r.status === 'completed');

  const getCourtName = (id) => courts.find(c => c.id === id)?.name || 'Cancha Desconocida';

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-primary">Mi Panel</h1>
        <p className="text-gray-dark mt-1">Bienvenido de nuevo, aquí está el resumen de tu actividad.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-light flex items-center gap-4">
          <div className="w-14 h-14 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-2xl">
            <i className="bi bi-calendar-check"></i>
          </div>
          <div>
            <p className="text-gray-dark text-sm">Próximas Reservas</p>
            <h3 className="text-2xl font-bold text-primary">{upcoming.length}</h3>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-light flex items-center gap-4">
          <div className="w-14 h-14 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-2xl">
            <i className="bi bi-trophy"></i>
          </div>
          <div>
            <p className="text-gray-dark text-sm">Partidos Jugados</p>
            <h3 className="text-2xl font-bold text-primary">{past.length}</h3>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-light flex items-center gap-4">
          <div className="w-14 h-14 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center text-2xl">
            <i className="bi bi-star"></i>
          </div>
          <div>
            <p className="text-gray-dark text-sm">Puntos Acumulados</p>
            <h3 className="text-2xl font-bold text-primary">1,250</h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Upcoming Reservations */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-primary">Próximas Reservas</h2>
            <Link to="/courts" className="text-sm text-secondary hover:underline">Nueva Reserva</Link>
          </div>
          
          <div className="bg-white rounded-2xl shadow-sm border border-gray-light overflow-hidden">
            {upcoming.length > 0 ? (
              <div className="divide-y divide-gray-light">
                {upcoming.map(res => (
                  <div key={res.id} className="p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-light rounded-xl flex flex-col items-center justify-center border border-gray-light">
                        <span className="text-xs text-gray-dark uppercase">{new Date(res.date).toLocaleDateString('es', { month: 'short' })}</span>
                        <span className="text-xl font-bold text-primary">{new Date(res.date).getDate()}</span>
                      </div>
                      <div>
                        <h4 className="font-bold text-primary">{getCourtName(res.courtId)}</h4>
                        <p className="text-gray-dark text-sm flex items-center gap-2 mt-1">
                          <i className="bi bi-clock"></i> {res.time} (1 hora)
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col sm:items-end gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        res.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {res.status === 'confirmed' ? 'Confirmada' : 'Pendiente Pago'}
                      </span>
                      <button className="text-red-500 hover:text-red-700 text-sm font-medium">
                        Cancelar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center">
                <p className="text-gray-dark mb-4">No tienes reservas próximas.</p>
                <Link to="/courts" className="btn-primary">Buscar Canchas</Link>
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity / Ads */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-primary">Recomendado para ti</h2>
          
          <div className="bg-white rounded-2xl shadow-sm border border-gray-light overflow-hidden">
            <img 
              src="https://images.unsplash.com/photo-1575361204480-aadea25e6e68?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80" 
              alt="Promo" 
              className="w-full h-32 object-cover"
            />
            <div className="p-5">
              <h4 className="font-bold text-primary mb-2">Descuento en Canchas Sintéticas</h4>
              <p className="text-sm text-gray-dark mb-4">Aprovecha 20% de descuento reservando de lunes a viernes en horario matutino.</p>
              <Link to="/courts" className="text-secondary text-sm font-medium hover:underline">Ver canchas aplicables</Link>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ClientDashboard;
