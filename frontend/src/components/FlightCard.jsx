import React from 'react';
import { useNavigate } from 'react-router-dom';

function FlightCard({ flight }) {
  const navigate = useNavigate();

  const formatTime = (datetime) => {
    const date = new Date(datetime);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (datetime) => {
    const date = new Date(datetime);
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  const getDuration = (departure, arrival) => {
    const start = new Date(departure);
    const end = new Date(arrival);
    const minutes = Math.round((end - start) / 60000);
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const seatAvailability = flight.seats_available / flight.seats_total;
  const seatStatus = seatAvailability > 0.3 ? 'good' : seatAvailability > 0.1 ? 'limited' : 'none';

  return (
    <div style={{
      background: 'white',
      borderRadius: 'var(--radius-lg)',
      padding: 'var(--spacing-lg)',
      boxShadow: 'var(--shadow-sm)',
      transition: 'all var(--transition-base)',
      border: '1px solid var(--border)',
      cursor: 'pointer',
      display: 'grid',
      gridTemplateColumns: '2fr 1.5fr 1.5fr 1fr',
      gap: 'var(--spacing-lg)',
      alignItems: 'center'
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.boxShadow = 'var(--shadow-lg)';
      e.currentTarget.style.transform = 'translateY(-2px)';
      e.currentTarget.style.borderColor = 'var(--border-light)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
      e.currentTarget.style.transform = 'translateY(0)';
      e.currentTarget.style.borderColor = 'var(--border)';
    }}>
      
      {/* Route Section */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 'var(--spacing-md)', alignItems: 'center' }}>
        <div>
          <p style={{ color: 'var(--text-tertiary)', fontSize: 'var(--font-size-xs)', fontWeight: '700', marginBottom: 'var(--spacing-xs)', textTransform: 'uppercase' }}>From</p>
          <p style={{ color: 'var(--text-primary)', fontSize: 'var(--font-size-xl)', fontWeight: '700', marginBottom: 'var(--spacing-xs)' }}>
            {flight.from_city_name}
          </p>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-lg)', fontWeight: '600' }}>
            {formatTime(flight.departure_time)}
          </p>
        </div>
        
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: '20px', marginBottom: 'var(--spacing-sm)' }}>✈️</p>
          <p style={{ color: 'var(--text-tertiary)', fontSize: 'var(--font-size-xs)', fontWeight: '600' }}>
            {getDuration(flight.departure_time, flight.arrival_time)}
          </p>
        </div>
        
        <div style={{ textAlign: 'right' }}>
          <p style={{ color: 'var(--text-tertiary)', fontSize: 'var(--font-size-xs)', fontWeight: '700', marginBottom: 'var(--spacing-xs)', textTransform: 'uppercase' }}>To</p>
          <p style={{ color: 'var(--text-primary)', fontSize: 'var(--font-size-xl)', fontWeight: '700', marginBottom: 'var(--spacing-xs)' }}>
            {flight.to_city_name}
          </p>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-lg)', fontWeight: '600' }}>
            {formatTime(flight.arrival_time)}
          </p>
        </div>
      </div>

      {/* Date Section */}
      <div>
        <p style={{ color: 'var(--text-tertiary)', fontSize: 'var(--font-size-xs)', fontWeight: '700', marginBottom: 'var(--spacing-xs)', textTransform: 'uppercase' }}>Date</p>
        <p style={{ color: 'var(--text-primary)', fontWeight: '600', fontSize: 'var(--font-size-md)' }}>
          {formatDate(flight.departure_time)}
        </p>
      </div>

      {/* Seats Section */}
      <div>
        <p style={{ color: 'var(--text-tertiary)', fontSize: 'var(--font-size-xs)', fontWeight: '700', marginBottom: 'var(--spacing-xs)', textTransform: 'uppercase' }}>Seats</p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' }}>
          <span style={{ 
            display: 'inline-block',
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: seatStatus === 'good' ? 'var(--success)' : seatStatus === 'limited' ? 'var(--warning)' : 'var(--danger)'
          }}></span>
          <span style={{ 
            color: seatStatus === 'good' ? 'var(--success)' : seatStatus === 'limited' ? 'var(--warning)' : 'var(--danger)', 
            fontWeight: '700', 
            fontSize: 'var(--font-size-md)' 
          }}>
            {flight.seats_available}/{flight.seats_total}
          </span>
        </div>
      </div>

      {/* Price & Action */}
      <div style={{ textAlign: 'right', display: 'grid', gap: 'var(--spacing-md)' }}>
        <div>
          <p style={{ color: 'var(--text-tertiary)', fontSize: 'var(--font-size-xs)', fontWeight: '700', marginBottom: 'var(--spacing-xs)', textTransform: 'uppercase' }}>Price</p>
          <p style={{ fontSize: 'var(--font-size-2xl)', fontWeight: '700', color: 'var(--primary)' }}>
            ₺{flight.price}
          </p>
        </div>
        <button
          className="btn btn-primary btn-sm"
          onClick={() => navigate(`/flight/${flight.flight_id}`)}
          style={{ width: '100%' }}
        >
          Book Now
        </button>
      </div>
    </div>
  );
}

export default FlightCard;