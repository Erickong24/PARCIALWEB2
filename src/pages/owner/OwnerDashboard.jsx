import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { courts as mockCourts } from '../../data/courts';

const OwnerDashboard = () => {
  const [stats, setStats] = useState(null);
  const [myCourts, setMyCourts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const currentUser = api.getCurrentUser();

  // Estados para el formulario de Nueva Cancha
  const [showModal, setShowModal] = useState(false);
  const [newCourtName, setNewCourtName] = useState('');
  const [newCourtType, setNewCourtType] = useState('Fútbol');
  const [newCourtLocation, setNewCourtLocation] = useState('Sede Norte');
  const [newCourtPrice, setNewCourtPrice] = useState('');
  const [newCourtImage, setNewCourtImage] = useState('');
  const [selectedFeatures, setSelectedFeatures] = useState([]);
  const [formError, setFormError] = useState(null);
  const [formIsSubmitting, setFormIsSubmitting] = useState(false);

  const availableFeatures = [
    "Césped sintético", 
    "Iluminación LED", 
    "Gradería", 
    "Camerinos", 
    "Polvo de ladrillo", 
    "Árbitro opcional", 
    "Bebederos", 
    "Parqueadero", 
    "Cafetería",
    "Techo cubierto",
    "Duchas al aire libre",
    "Cristal panorámico"
  ];

  const handleFeatureToggle = (feature) => {
    setSelectedFeatures(prev => 
      prev.includes(feature) 
        ? prev.filter(f => f !== feature) 
        : [...prev, feature]
    );
  };

  const handleCreateCourt = async (e) => {
    e.preventDefault();
    if (!newCourtName || !newCourtPrice) {
      setFormError('El nombre y el precio son requeridos.');
      return;
    }

    setFormIsSubmitting(true);
    setFormError(null);

    try {
      const courtData = {
        name: newCourtName,
        type: newCourtType,
        location: newCourtLocation,
        pricePerHour: parseFloat(newCourtPrice),
        image: newCourtImage.trim() || undefined,
        features: selectedFeatures
      };

      const createdCourt = await api.createCourt(courtData);

      // Agregar reactivamente a la lista
      setMyCourts(prev => [createdCourt, ...prev]);

      // Resetear campos y cerrar modal
      setNewCourtName('');
      setNewCourtPrice('');
      setNewCourtImage('');
      setSelectedFeatures([]);
      setShowModal(false);
      alert('¡Cancha registrada e insertada en la base de datos SQL con éxito!');
    } catch (err) {
      console.error(err);
      setFormError(err.message || 'Error al guardar la cancha.');
    } finally {
      setFormIsSubmitting(false);
    }
  };

  useEffect(() => {
    const fetchOwnerData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const statsData = await api.getOwnerStats();
        setStats(statsData);

        // Cargar todas las canchas de la base de datos y filtrar las que le pertenecen al dueño actual
        const courtsData = await api.getCourts();
        const filtered = courtsData.filter(c => c.ownerId === (currentUser?.id || 3));
        setMyCourts(filtered);
      } catch (err) {
        console.error(err);
        setError('Error al cargar la información del panel.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchOwnerData();
  }, []);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-gray-dark text-lg">Cargando panel del propietario...</p>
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

  const upcomingReservations = stats?.upcomingReservations || [];
  const totalEarnings = stats?.totalEarnings || 0;
  const totalReservations = stats?.totalReservations || 0;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-primary">Panel de Control</h1>
          <p className="text-gray-dark mt-1">Gestiona tus instalaciones y reservas (Base de Datos Real).</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="btn-primary text-sm py-2 px-4 flex items-center gap-2"
        >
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
                  return (
                    <tr key={res.id} className="hover:bg-gray-50">
                      <td className="p-4 font-medium text-primary">{res.clientName || `Cliente #${res.clientId}`}</td>
                      <td className="p-4 text-gray-dark">{res.courtName}</td>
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

      {/* Modal Nueva Cancha */}
      {showModal && (
        <div className="fixed inset-0 bg-primary/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="p-6 border-b border-gray-light flex justify-between items-center bg-primary text-white">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <i className="bi bi-plus-circle"></i> Registrar Nueva Cancha
              </h2>
              <button 
                onClick={() => setShowModal(false)}
                className="text-white/80 hover:text-white"
              >
                <i className="bi bi-x-lg text-lg"></i>
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleCreateCourt} className="p-6 overflow-y-auto space-y-4 flex-1">
              {formError && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
                  <i className="bi bi-exclamation-triangle-fill"></i>
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-primary mb-1">Nombre de la Cancha *</label>
                <input 
                  type="text" 
                  value={newCourtName}
                  onChange={(e) => setNewCourtName(e.target.value)}
                  className="input-field" 
                  placeholder="Ej. Cancha Sintética Las Palmas" 
                  required 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-primary mb-1">Deporte / Tipo</label>
                  <select 
                    value={newCourtType}
                    onChange={(e) => setNewCourtType(e.target.value)}
                    className="input-field"
                  >
                    <option value="Fútbol">Fútbol</option>
                    <option value="Tenis">Tenis</option>
                    <option value="Baloncesto">Baloncesto</option>
                    <option value="Padel">Padel</option>
                    <option value="Voleibol">Voleibol</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-primary mb-1">Precio por Hora (COP) *</label>
                  <input 
                    type="number" 
                    value={newCourtPrice}
                    onChange={(e) => setNewCourtPrice(e.target.value)}
                    className="input-field" 
                    placeholder="Ej. 50000" 
                    required 
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-primary mb-1">Ubicación / Sede</label>
                <select 
                  value={newCourtLocation}
                  onChange={(e) => setNewCourtLocation(e.target.value)}
                  className="input-field"
                >
                  <option value="Sede Norte">Sede Norte</option>
                  <option value="Sede Sur">Sede Sur</option>
                  <option value="Sede Occidente">Sede Occidente</option>
                  <option value="Club Norte">Club Norte</option>
                  <option value="Complejo Deportivo Sur">Complejo Deportivo Sur</option>
                  <option value="Centro">Centro</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-primary mb-1">URL de Imagen (Opcional)</label>
                <input 
                  type="url" 
                  value={newCourtImage}
                  onChange={(e) => setNewCourtImage(e.target.value)}
                  className="input-field" 
                  placeholder="https://images.unsplash.com/..." 
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-primary mb-2">Características Especiales</label>
                <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2 border border-gray-light rounded-xl bg-gray-50">
                  {availableFeatures.map((feat) => (
                    <label key={feat} className="flex items-center gap-2 text-xs text-primary cursor-pointer select-none">
                      <input 
                        type="checkbox" 
                        checked={selectedFeatures.includes(feat)}
                        onChange={() => handleFeatureToggle(feat)}
                        className="rounded text-secondary focus:ring-secondary"
                      />
                      {feat}
                    </label>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-gray-light flex gap-3 justify-end">
                <button 
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-gray-light text-primary hover:bg-gray-50 rounded-xl transition-colors text-sm font-medium"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  disabled={formIsSubmitting}
                  className="px-6 py-2 bg-secondary text-white hover:bg-secondary-hover rounded-xl shadow-md transition-colors text-sm font-bold flex items-center gap-2"
                >
                  {formIsSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Registrando...
                    </>
                  ) : (
                    'Registrar Cancha'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OwnerDashboard;
