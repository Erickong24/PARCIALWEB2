import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../../services/api';

const CourtDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [court, setCourt] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Mock schedule dates
  const today = new Date();
  const dates = Array.from({length: 5}, (_, i) => {
    const d = new Date();
    d.setDate(today.getDate() + i);
    return d;
  });

  const [selectedDate, setSelectedDate] = useState(0);
  const [selectedTime, setSelectedTime] = useState(null);

  const times = ['10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'];

  useEffect(() => {
    const fetchCourt = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await api.getCourt(id);
        setCourt(data);
      } catch (err) {
        console.error(err);
        setError('Error al cargar la información de la cancha.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchCourt();
  }, [id]);

  // Randomly make some times unavailable based on court id and date index
  const getIsAvailable = (timeIdx) => {
    if (!court) return false;
    return (court.id + selectedDate + timeIdx) % 3 !== 0;
  };

  const handleReserve = () => {
    if (selectedTime && court) {
      navigate('/reservation', { state: { court, date: dates[selectedDate].toISOString(), time: selectedTime } });
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 min-h-[60vh] bg-light">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-gray-dark text-lg">Cargando detalles de la cancha...</p>
      </div>
    );
  }

  if (error || !court) {
    return (
      <div className="text-center py-20 bg-light min-h-[60vh]">
        <div className="bg-red-50 border border-red-200 text-red-600 px-6 py-4 rounded-2xl text-center max-w-lg mx-auto">
          <i className="bi bi-exclamation-triangle-fill text-3xl mb-2 block"></i>
          <p className="font-semibold">{error || 'Cancha no encontrada'}</p>
          <Link to="/courts" className="btn-primary mt-4 inline-block">Volver a Canchas</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-light min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb */}
        <nav className="mb-6 flex text-sm text-gray-dark">
          <Link to="/" className="hover:text-primary">Inicio</Link>
          <span className="mx-2">/</span>
          <Link to="/courts" className="hover:text-primary">Canchas</Link>
          <span className="mx-2">/</span>
          <span className="text-primary font-medium">{court.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-light">
              <img src={court.image} alt={court.name} className="w-full h-96 object-cover" />
              <div className="p-8">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="bg-secondary/10 text-secondary text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-3 inline-block">
                      {court.type}
                    </span>
                    <h1 className="text-3xl font-bold text-primary mb-2">{court.name}</h1>
                    <p className="text-gray-dark flex items-center gap-2">
                      <i className="bi bi-geo-alt"></i> {court.location}
                    </p>
                  </div>
                  <div className="bg-primary text-white px-4 py-2 rounded-xl text-center shadow-md">
                    <div className="flex items-center gap-1 text-yellow-400 justify-center">
                      <i className="bi bi-star-fill text-sm"></i>
                      <span className="font-bold">{court.rating}</span>
                    </div>
                    <span className="text-xs text-gray-400">124 opiniones</span>
                  </div>
                </div>

                <div className="py-6 border-t border-gray-light mt-6">
                  <h3 className="text-xl font-bold text-primary mb-4">Características</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {court.features.map((feat, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-gray-dark">
                        <i className="bi bi-check-circle-fill text-secondary"></i>
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="py-6 border-t border-gray-light">
                  <h3 className="text-xl font-bold text-primary mb-4">Información Adicional</h3>
                  <p className="text-gray-dark leading-relaxed">
                    Las instalaciones cuentan con todas las comodidades necesarias para tu partido. 
                    Por favor llegar 15 minutos antes de la hora reservada. El uso de calzado adecuado es obligatorio. 
                    La reserva incluye acceso a camerinos y duchas si están disponibles dentro de las características.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Reservation Widget */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-light p-6 sticky top-24">
              <div className="mb-6 pb-6 border-b border-gray-light">
                <span className="text-gray-dark text-sm">Precio por hora</span>
                <div className="text-3xl font-bold text-primary">${court.pricePerHour.toLocaleString()}</div>
              </div>

              <h3 className="font-bold text-primary mb-4">Selecciona una fecha</h3>
              <div className="flex gap-2 overflow-x-auto pb-4 mb-4 scrollbar-hide">
                {dates.map((date, idx) => (
                  <button 
                    key={idx}
                    onClick={() => { setSelectedDate(idx); setSelectedTime(null); }}
                    className={`flex-shrink-0 w-16 h-20 rounded-xl flex flex-col items-center justify-center border-2 transition-all ${
                      selectedDate === idx 
                      ? 'border-secondary bg-secondary/10 text-secondary' 
                      : 'border-gray-light bg-white text-gray-dark hover:border-gray'
                    }`}
                  >
                    <span className="text-xs uppercase font-medium">{date.toLocaleDateString('es', { weekday: 'short' })}</span>
                    <span className="text-xl font-bold">{date.getDate()}</span>
                  </button>
                ))}
              </div>

              <h3 className="font-bold text-primary mb-4">Horarios disponibles</h3>
              <div className="grid grid-cols-3 gap-3 mb-8">
                {times.map((time, idx) => {
                  const available = getIsAvailable(idx);
                  return (
                    <button
                      key={idx}
                      disabled={!available}
                      onClick={() => setSelectedTime(time)}
                      className={`py-2 rounded-lg font-medium text-sm transition-all ${
                        !available 
                        ? 'bg-gray-light text-gray opacity-50 cursor-not-allowed line-through' 
                        : selectedTime === time 
                          ? 'bg-primary text-white shadow-md' 
                          : 'bg-white border border-gray-light text-primary hover:border-primary'
                      }`}
                    >
                      {time}
                    </button>
                  );
                })}
              </div>

              <button 
                onClick={handleReserve}
                disabled={!selectedTime}
                className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${
                  selectedTime 
                  ? 'bg-secondary text-white hover:bg-secondary-hover shadow-lg shadow-secondary/30' 
                  : 'bg-gray-light text-gray cursor-not-allowed'
                }`}
              >
                {selectedTime ? 'Continuar Reserva' : 'Selecciona un horario'}
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default CourtDetail;
