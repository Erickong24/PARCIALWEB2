import React from 'react';
import { courts } from '../../data/courts';
import { reservations } from '../../data/reservations';

const OwnerDashboard = () => {
  const myCourts = courts.filter(c => c.ownerId === 3);
  const courtIds = myCourts.map(c => c.id);
  
  const myReservations = reservations.filter(r => courtIds.includes(r.courtId));
  const upcomingReservations = myReservations.filter(r => r.status === 'confirmed' || r.status === 'pending');
  
  const totalEarnings = myReservations
    .filter(r => r.status === 'completed' || r.status === 'confirmed')
    .reduce((acc, curr) => acc + curr.total, 0);

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-primary">Panel de Control</h1>
          <p className="text-gray-dark mt-1">Gestiona tus instalaciones y reservas.</p>
        </div>
        <button className="btn-primary text-sm py-2 px-4 flex items-center gap-2">
          <i className="bi bi-plus-lg"></i> Nueva Cancha
        </button>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-light border-l-4 border-l-blue-500">
          <p className="text-gray-dark text-sm font-medium mb-1">Mis Canchas</p>
          <h3 className="text-3xl font-bold text-primary">{myCourts.length}</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-light border-l-4 border-l-green-500">
          <p className="text-gray-dark text-sm font-medium mb-1">Ingresos (Mes)</p>
          <h3 className="text-3xl font-bold text-primary">${totalEarnings.toLocaleString()}</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-light border-l-4 border-l-purple-500">
          <p className="text-gray-dark text-sm font-medium mb-1">Reservas Próximas</p>
          <h3 className="text-3xl font-bold text-primary">{upcomingReservations.length}</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        
        {/* Mis Canchas */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-primary">Mis Instalaciones</h2>
          </div>
          
          <div className="grid gap-4">
            {myCourts.map(court => (
              <div key={court.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-light flex items-center gap-4">
                <img src={court.image} alt={court.name} className="w-20 h-20 rounded-lg object-cover" />
                <div className="flex-1">
                  <div className="flex justify-between">
                    <h3 className="font-bold text-primary">{court.name}</h3>
                    <span className="text-sm font-medium text-primary">${court.pricePerHour.toLocaleString()}/h</span>
                  </div>
                  <p className="text-xs text-gray-dark">{court.type} • {court.location}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${court.available ? 'bg-green-500' : 'bg-red-500'}`}></span>
                    <span className="text-xs font-medium text-gray-dark">
                      {court.available ? 'Activa' : 'Mantenimiento'}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <button className="w-8 h-8 rounded-full bg-gray-light text-primary flex items-center justify-center hover:bg-gray-200 transition-colors">
                    <i className="bi bi-pencil"></i>
                  </button>
                  <button className="w-8 h-8 rounded-full bg-gray-light text-primary flex items-center justify-center hover:bg-gray-200 transition-colors">
                    <i className="bi bi-calendar3"></i>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Reservas Recientes */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-light flex flex-col h-full">
          <div className="p-6 border-b border-gray-light flex justify-between items-center">
            <h2 className="text-xl font-bold text-primary">Reservas Recibidas</h2>
            <select className="text-sm border border-gray-light rounded p-1 text-gray-dark">
              <option>Esta semana</option>
              <option>Este mes</option>
              <option>Todas</option>
            </select>
          </div>
          
          <div className="p-0 flex-1 overflow-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-xs uppercase text-gray-dark">
                  <th className="p-4 font-medium">Cliente</th>
                  <th className="p-4 font-medium">Cancha</th>
                  <th className="p-4 font-medium">Fecha/Hora</th>
                  <th className="p-4 font-medium">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-light text-sm">
                {upcomingReservations.map(res => {
                  const court = courts.find(c => c.id === res.courtId);
                  return (
                    <tr key={res.id} className="hover:bg-gray-50">
                      <td className="p-4 font-medium text-primary">Cliente #{res.clientId}</td>
                      <td className="p-4 text-gray-dark">{court?.name}</td>
                      <td className="p-4 text-gray-dark">{res.date} <br/> <span className="font-medium">{res.time}</span></td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          res.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {res.status === 'confirmed' ? 'Confirmada' : 'Pendiente'}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};

export default OwnerDashboard;
