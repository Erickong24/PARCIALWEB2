import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { users as mockUsers } from '../../data/users';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAdminStats = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await api.getAdminStats();
        setStats(data);
      } catch (err) {
        console.error(err);
        setError('Error al cargar estadísticas globales.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchAdminStats();
  }, []);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-gray-dark text-lg">Cargando panel administrativo...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-600 px-6 py-4 rounded-2xl text-center max-w-lg mx-auto my-10">
        <i className="bi bi-exclamation-triangle-fill text-3xl mb-2 block"></i>
        <p className="font-semibold">{error}</p>
      </div>
    );
  }

  const { totalUsers, totalCourts, totalReservations, totalEarnings, latestReservations } = stats || {
    totalUsers: 0,
    totalCourts: 0,
    totalReservations: 0,
    totalEarnings: 0,
    latestReservations: []
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-primary">Panel Administrativo</h1>
          <p className="text-gray-dark mt-1">Visión general del sistema SportReserve (Base de Datos Real).</p>
        </div>
        <button className="btn-primary text-sm py-2 px-4 flex items-center gap-2">
          <i className="bi bi-download"></i> Reporte
        </button>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-light">
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center text-xl">
              <i className="bi bi-people"></i>
            </div>
            <span className="text-green-500 flex items-center text-sm font-medium">
              <i className="bi bi-arrow-up-short"></i> Activos
            </span>
          </div>
          <h3 className="text-3xl font-bold text-primary mb-1">{totalUsers}</h3>
          <p className="text-gray-dark text-sm">Usuarios Totales</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-light">
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-xl flex items-center justify-center text-xl">
              <i className="bi bi-cash-stack"></i>
            </div>
            <span className="text-green-500 flex items-center text-sm font-medium">
              <i className="bi bi-arrow-up-short"></i> Ventas
            </span>
          </div>
          <h3 className="text-3xl font-bold text-primary mb-1">${totalEarnings.toLocaleString()}</h3>
          <p className="text-gray-dark text-sm">Ingresos Totales</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-light">
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center text-xl">
              <i className="bi bi-geo-alt"></i>
            </div>
            <span className="text-gray-dark flex items-center text-sm font-medium">
              100%
            </span>
          </div>
          <h3 className="text-3xl font-bold text-primary mb-1">{totalCourts}</h3>
          <p className="text-gray-dark text-sm">Canchas Activas</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-light">
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 bg-yellow-100 text-yellow-600 rounded-xl flex items-center justify-center text-xl">
              <i className="bi bi-calendar-check"></i>
            </div>
            <span className="text-green-500 flex items-center text-sm font-medium">
              <i className="bi bi-arrow-up-short"></i> Al día
            </span>
          </div>
          <h3 className="text-3xl font-bold text-primary mb-1">{totalReservations}</h3>
          <p className="text-gray-dark text-sm">Reservas Totales</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Users */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-light overflow-hidden">
          <div className="p-6 border-b border-gray-light flex justify-between items-center">
            <h3 className="font-bold text-primary text-lg">Nuevos Usuarios</h3>
            <button className="text-secondary text-sm font-medium">Ver todos</button>
          </div>
          <div className="divide-y divide-gray-light">
            {mockUsers.map((user, idx) => (
              <div key={idx} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                  <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full" />
                  <div>
                    <h4 className="font-medium text-primary text-sm">{user.name}</h4>
                    <p className="text-xs text-gray-dark">{user.email}</p>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded text-xs font-medium uppercase ${
                  user.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                  user.role === 'owner' ? 'bg-blue-100 text-blue-700' : 'bg-gray-200 text-gray-700'
                }`}>
                  {user.role}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Reservations */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-light overflow-hidden">
          <div className="p-6 border-b border-gray-light flex justify-between items-center">
            <h3 className="font-bold text-primary text-lg">Últimas Reservas (Base de Datos)</h3>
            <button className="text-secondary text-sm font-medium">Ver todas</button>
          </div>
          <div className="divide-y divide-gray-light">
            {latestReservations.length > 0 ? (
              latestReservations.map((res) => (
                <div key={res.id} className="p-4 flex flex-col gap-2 hover:bg-gray-50 transition-colors">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-gray-dark">#{res.id}</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      res.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                      res.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                      res.status === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-gray-200 text-gray-700'
                    }`}>
                      {res.status === 'confirmed' ? 'Confirmada' : res.status === 'pending' ? 'Pendiente' : res.status === 'cancelled' ? 'Cancelada' : 'Completada'}
                    </span>
                  </div>
                  <div className="flex justify-between items-end">
                    <div>
                      <h4 className="font-medium text-primary text-sm">{res.courtName}</h4>
                      <p className="text-xs text-gray-dark mt-1">{res.date} a las {res.time} • {res.clientName}</p>
                    </div>
                    <span className="font-bold text-primary text-sm">${res.total.toLocaleString()}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-gray-dark">
                No hay reservas registradas en la base de datos.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
