import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';

const Home = () => {
  const [featuredCourts, setFeaturedCourts] = useState([]);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const data = await api.getCourts();
        setFeaturedCourts(data.slice(0, 3));
      } catch (err) {
        console.error('Error fetching featured courts:', err);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative bg-primary text-white overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1518605368461-1ee7a177d344?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80" 
            alt="Hero Background" 
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-primary to-transparent"></div>
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 flex flex-col md:flex-row items-center">
          <div className="md:w-1/2 space-y-6">
            <div className="inline-block px-4 py-1 rounded-full bg-secondary/20 text-secondary border border-secondary/30 text-sm font-semibold mb-2">
              #1 en Reservas Deportivas
            </div>
            <h1 className="text-4xl md:text-6xl font-bold leading-tight">
              Encuentra y Reserva <br />
              <span className="text-secondary">Tu Cancha Ideal</span>
            </h1>
            <p className="text-lg text-gray-light max-w-lg">
              La plataforma más rápida y segura para reservar espacios deportivos. Fútbol, tenis, baloncesto y más en un solo lugar.
            </p>
            <div className="flex flex-wrap gap-4 pt-4">
              <Link to="/courts" className="btn-primary text-lg px-8 py-3">Buscar Cancha</Link>
              <Link to="/register" className="btn-outline text-white border-white hover:bg-white hover:text-primary text-lg px-8 py-3">Soy Dueño</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-primary mb-4">¿Por qué elegir SportReserve?</h2>
            <p className="text-gray-dark max-w-2xl mx-auto">Disfruta de la mejor experiencia de reserva con beneficios pensados para ti y tu comodidad.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-light hover:shadow-md transition-shadow text-center group">
              <div className="w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-secondary group-hover:text-white transition-colors text-secondary text-2xl">
                <i className="bi bi-stopwatch"></i>
              </div>
              <h3 className="text-xl font-bold text-primary mb-3">Reserva en Segundos</h3>
              <p className="text-gray-dark">Encuentra disponibilidad en tiempo real y asegura tu espacio con solo un par de clics.</p>
            </div>
            
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-light hover:shadow-md transition-shadow text-center group">
              <div className="w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-secondary group-hover:text-white transition-colors text-secondary text-2xl">
                <i className="bi bi-shield-check"></i>
              </div>
              <h3 className="text-xl font-bold text-primary mb-3">Pagos Seguros</h3>
              <p className="text-gray-dark">Diferentes métodos de pago 100% seguros y confirmación inmediata de tu reserva.</p>
            </div>
            
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-light hover:shadow-md transition-shadow text-center group">
              <div className="w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-secondary group-hover:text-white transition-colors text-secondary text-2xl">
                <i className="bi bi-star"></i>
              </div>
              <h3 className="text-xl font-bold text-primary mb-3">Las Mejores Canchas</h3>
              <p className="text-gray-dark">Acceso a instalaciones verificadas con calificaciones reales de otros deportistas.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Courts */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl font-bold text-primary mb-2">Canchas Destacadas</h2>
              <p className="text-gray-dark">Los escenarios deportivos preferidos por nuestros usuarios</p>
            </div>
            <Link to="/courts" className="text-secondary font-medium hover:text-secondary-hover hidden sm:block">
              Ver todas <i className="bi bi-arrow-right"></i>
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredCourts.map(court => (
              <div key={court.id} className="card group cursor-pointer">
                <div className="relative h-48 overflow-hidden">
                  <img 
                    src={court.image} 
                    alt={court.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-2 py-1 rounded-lg text-sm font-bold text-primary flex items-center gap-1 shadow-sm">
                    <i className="bi bi-star-fill text-yellow-400"></i> {court.rating}
                  </div>
                  <div className="absolute bottom-4 left-4 bg-primary text-white text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
                    {court.type}
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="text-xl font-bold text-primary mb-1 group-hover:text-secondary transition-colors">{court.name}</h3>
                  <p className="text-gray-dark text-sm flex items-center gap-2 mb-4">
                    <i className="bi bi-geo-alt"></i> {court.location}
                  </p>
                  <div className="flex justify-between items-center pt-4 border-t border-gray-light">
                    <div>
                      <span className="text-gray-dark text-sm">Precio / hora</span>
                      <p className="font-bold text-primary text-lg">${court.pricePerHour.toLocaleString()}</p>
                    </div>
                    <Link to={`/courts/${court.id}`} className="btn-primary py-1.5 px-4 text-sm">Reservar</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-10 text-center sm:hidden">
            <Link to="/courts" className="btn-outline w-full inline-block">Ver todas las canchas</Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-secondary text-white text-center">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">¿Eres dueño de una cancha?</h2>
          <p className="text-lg text-white/90 mb-10">Únete a nuestra plataforma, aumenta tus reservas y gestiona tu negocio de forma inteligente desde nuestro panel de control especializado.</p>
          <Link to="/register" className="bg-white text-secondary font-bold text-lg px-8 py-3 rounded-lg hover:bg-gray-100 transition-colors shadow-lg">
            Registrar mi complejo deportivo
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
