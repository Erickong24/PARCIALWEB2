import React, { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { api } from '../../services/api';

const Reservation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState(null);

  // If accessed directly without state, redirect to courts
  if (!location.state || !location.state.court) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-light">
        <i className="bi bi-exclamation-circle text-5xl text-gray mb-4"></i>
        <h2 className="text-2xl font-bold text-primary mb-4">Información de reserva incompleta</h2>
        <Link to="/courts" className="btn-primary">Volver a Canchas</Link>
      </div>
    );
  }

  const { court, date, time } = location.state;
  const reserveDate = new Date(date);

  const handlePayment = async (e) => {
    e.preventDefault();
    setIsProcessing(true);
    setError(null);
    
    try {
      const methodMap = {
        card: 'credit_card',
        transfer: 'transfer',
        cash: 'cash'
      };

      const formattedDate = reserveDate.toISOString().split('T')[0];

      await api.createReservation({
        courtId: court.id,
        date: formattedDate,
        time,
        paymentMethod: methodMap[paymentMethod]
      });

      // Redirigir a Mi Panel con éxito
      navigate('/client/dashboard', { state: { success: true } });
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error al guardar la reserva en la base de datos.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="bg-light min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="mb-8">
          <Link to={`/courts/${court.id}`} className="text-gray-dark hover:text-primary flex items-center gap-2 mb-4">
            <i className="bi bi-arrow-left"></i> Volver a la cancha
          </Link>
          <h1 className="text-3xl font-bold text-primary">Completar Reserva</h1>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm mb-6 flex items-center gap-2">
            <i className="bi bi-exclamation-triangle-fill"></i>
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-col md:flex-row gap-8">
          
          {/* Payment Form */}
          <div className="w-full md:w-2/3 space-y-6">
            <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-light">
              <h2 className="text-xl font-bold text-primary mb-6 flex items-center gap-2">
                <i className="bi bi-credit-card"></i> Método de Pago
              </h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                <button 
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`p-4 rounded-xl border-2 flex flex-col items-center justify-center gap-2 transition-all ${paymentMethod === 'card' ? 'border-secondary bg-secondary/5 text-secondary' : 'border-gray-light text-gray-dark hover:border-gray'}`}
                >
                  <i className="bi bi-credit-card-2-front text-2xl"></i>
                  <span className="font-medium text-sm">Tarjeta</span>
                </button>
                <button 
                  type="button"
                  onClick={() => setPaymentMethod('transfer')}
                  className={`p-4 rounded-xl border-2 flex flex-col items-center justify-center gap-2 transition-all ${paymentMethod === 'transfer' ? 'border-secondary bg-secondary/5 text-secondary' : 'border-gray-light text-gray-dark hover:border-gray'}`}
                >
                  <i className="bi bi-bank text-2xl"></i>
                  <span className="font-medium text-sm">Transferencia</span>
                </button>
                <button 
                  type="button"
                  onClick={() => setPaymentMethod('cash')}
                  className={`p-4 rounded-xl border-2 flex flex-col items-center justify-center gap-2 transition-all ${paymentMethod === 'cash' ? 'border-secondary bg-secondary/5 text-secondary' : 'border-gray-light text-gray-dark hover:border-gray'}`}
                >
                  <i className="bi bi-cash-coin text-2xl"></i>
                  <span className="font-medium text-sm">Efectivo local</span>
                </button>
              </div>

              {paymentMethod === 'card' && (
                <form id="payment-form" onSubmit={handlePayment} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-primary mb-1">Nombre en la tarjeta</label>
                    <input type="text" className="input-field" placeholder="Ej. Juan Pérez" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-primary mb-1">Número de tarjeta</label>
                    <div className="relative">
                      <input type="text" className="input-field pl-10" placeholder="0000 0000 0000 0000" required />
                      <i className="bi bi-credit-card absolute left-3 top-3 text-gray"></i>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-primary mb-1">Fecha de Expiración</label>
                      <input type="text" className="input-field" placeholder="MM/YY" required />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-primary mb-1">CVC</label>
                      <input type="text" className="input-field" placeholder="123" required />
                    </div>
                  </div>
                </form>
              )}

              {paymentMethod === 'transfer' && (
                <div className="bg-gray-light p-6 rounded-xl border border-gray text-center space-y-4">
                  <i className="bi bi-bank text-4xl text-primary"></i>
                  <h3 className="font-bold text-primary">Transferencia Bancaria</h3>
                  <p className="text-gray-dark text-sm">Realiza una transferencia a la cuenta de la cancha. Tu reserva quedará en estado "Pendiente" hasta que confirmes el pago enviando el comprobante.</p>
                </div>
              )}

              {paymentMethod === 'cash' && (
                <div className="bg-gray-light p-6 rounded-xl border border-gray text-center space-y-4">
                  <i className="bi bi-cash-coin text-4xl text-primary"></i>
                  <h3 className="font-bold text-primary">Pago en Efectivo</h3>
                  <p className="text-gray-dark text-sm">Pagarás el total al llegar a la instalación. Por favor llega 15 minutos antes, de lo contrario la reserva podría cancelarse automáticamente.</p>
                </div>
              )}
            </div>
          </div>

          {/* Order Summary */}
          <div className="w-full md:w-1/3">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-light overflow-hidden sticky top-24">
              <div className="bg-primary p-4">
                <h2 className="text-white font-bold flex items-center gap-2">
                  <i className="bi bi-receipt"></i> Resumen
                </h2>
              </div>
              <div className="p-6 space-y-6">
                
                <div className="flex gap-4 items-center">
                  <img src={court.image} alt={court.name} className="w-16 h-16 rounded-lg object-cover" />
                  <div>
                    <h3 className="font-bold text-primary text-sm line-clamp-1">{court.name}</h3>
                    <p className="text-gray-dark text-xs">{court.type}</p>
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-gray-light text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-dark flex items-center gap-2"><i className="bi bi-calendar"></i> Fecha:</span>
                    <span className="font-medium text-primary">{reserveDate.toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-dark flex items-center gap-2"><i className="bi bi-clock"></i> Hora:</span>
                    <span className="font-medium text-primary">{time}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-dark flex items-center gap-2"><i className="bi bi-hourglass"></i> Duración:</span>
                    <span className="font-medium text-primary">1 hora</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-light space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-dark">Subtotal</span>
                    <span className="font-medium">${court.pricePerHour.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-dark">Tarifa de servicio</span>
                    <span className="font-medium">$0</span>
                  </div>
                  <div className="flex justify-between items-center pt-2 mt-2 border-t border-gray-light border-dashed">
                    <span className="font-bold text-primary">Total a Pagar</span>
                    <span className="font-bold text-2xl text-secondary">${court.pricePerHour.toLocaleString()}</span>
                  </div>
                </div>

                <button 
                  type={paymentMethod === 'card' ? 'submit' : 'button'}
                  form={paymentMethod === 'card' ? 'payment-form' : undefined}
                  onClick={paymentMethod !== 'card' ? handlePayment : undefined}
                  disabled={isProcessing}
                  className="w-full btn-primary py-3 flex justify-center items-center gap-2"
                >
                  {isProcessing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Procesando...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-check-circle"></i> Confirmar Reserva
                    </>
                  )}
                </button>
                <p className="text-xs text-center text-gray-dark mt-2">
                  Al confirmar, aceptas nuestros términos y condiciones.
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Reservation;
