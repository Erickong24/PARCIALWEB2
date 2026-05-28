import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';

const Courts = () => {
  const [courtsList, setCourtsList] = useState([]);
  const [filterType, setFilterType] = useState('Todos');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCourts = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await api.getCourts();
        setCourtsList(data);
      } catch (err) {
        console.error(err);
        setError('Error al cargar las canchas.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchCourts();
  }, []);

  const types = ['Todos', ...new Set(courtsList.map(c => c.type))];
  const filteredCourts = filterType === 'Todos' ? courtsList : courtsList.filter(c => c.type === filterType);

  return (
    <div className="min-h-screen bg-light py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header & Filters */}
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-primary mb-4">Explora Nuestras Canchas</h1>
          <p className="text-gray-dark text-lg max-w-2xl">Encuentra el lugar perfecto para tu próximo partido. Filtra por deporte y elige la cancha que mejor se adapte a tus necesidades.</p>
          
          <div className="mt-8 flex flex-wrap gap-3">
            {types.map(type => (
              <button 
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-6 py-2 rounded-full font-medium transition-colors ${
                  filterType === type 
                  ? 'bg-primary text-white shadow-md' 
                  : 'bg-white text-gray-dark border border-gray-light hover:bg-gray-100'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Content Area */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-gray-dark text-lg">Cargando canchas desde la base de datos...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-600 px-6 py-4 rounded-2xl text-center max-w-lg mx-auto">
            <i className="bi bi-exclamation-triangle-fill text-3xl mb-2 block"></i>
            <p className="font-semibold">{error}</p>
          </div>
        ) : (
          <>
            {/* Courts Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredCourts.map(court => (
                <div key={court.id} className="card group flex flex-col">
                  <div className="relative h-56 overflow-hidden">
                    <img 
                      src={court.image} 
                      alt={court.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-2 py-1 rounded-lg text-sm font-bold text-primary flex items-center gap-1 shadow-sm">
                      <i className="bi bi-star-fill text-yellow-400"></i> {court.rating}
                    </div>
                    <div className="absolute top-4 left-4">
                      {court.available ? (
                        <span className="bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">Disponible</span>
                      ) : (
                        <span className="bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">Ocupada hoy</span>
                      )}
                    </div>
                  </div>
                  
                  <div className="p-6 flex-grow flex flex-col">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-xl font-bold text-primary group-hover:text-secondary transition-colors">{court.name}</h3>
                    </div>
                    
                    <p className="text-gray-dark text-sm flex items-center gap-2 mb-4">
                      <i className="bi bi-geo-alt"></i> {court.location}
                    </p>

                    <div className="flex flex-wrap gap-2 mb-6">
                      {court.features.slice(0, 2).map((feat, idx) => (
                        <span key={idx} className="bg-gray-light text-gray-dark text-xs px-2 py-1 rounded">
                          {feat}
                        </span>
                      ))}
                      {court.features.length > 2 && (
                        <span className="bg-gray-light text-gray-dark text-xs px-2 py-1 rounded">
                          +{court.features.length - 2}
                        </span>
                      )}
                    </div>
                    
                    <div className="mt-auto flex justify-between items-center pt-4 border-t border-gray-light">
                      <div>
                        <span className="text-gray-dark text-xs">Precio / hora</span>
                        <p className="font-bold text-primary text-xl">${court.pricePerHour.toLocaleString()}</p>
                      </div>
                      <Link to={`/courts/${court.id}`} className="btn-primary py-2 px-5 text-sm">
                        Ver Detalles
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {filteredCourts.length === 0 && (
              <div className="text-center py-20">
                <i className="bi bi-emoji-frown text-5xl text-gray mb-4 block"></i>
                <h3 className="text-2xl font-bold text-primary mb-2">No se encontraron canchas</h3>
                <p className="text-gray-dark">Intenta con otro filtro de búsqueda.</p>
              </div>
            )}
          </>
        )}

      </div>
    </div>
  );
};

export default Courts;
