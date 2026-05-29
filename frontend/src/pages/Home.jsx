import React, { useState, useEffect } from 'react';
import axios from 'axios';
import FlightCard from '../components/FlightCard';

const API = 'http://localhost:5001';

function Home() {
  const [cities, setCities] = useState([]);
  const [fromCity, setFromCity] = useState('');
  const [toCity, setToCity] = useState('');
  const [date, setDate] = useState('');
  const [flights, setFlights] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios.get(`${API}/flights/cities/all`).then(res => setCities(res.data));
  }, []);

  const handleSearch = async () => {
    if (!fromCity || !toCity || !date) return alert('Please fill in all fields!');
    setLoading(true);
    try {
      const res = await axios.get(`${API}/flights/search`, {
        params: { from_city: fromCity, to_city: toCity, date }
      });
      setFlights(res.data);
      setSearched(true);
    } catch (err) {
      alert('An error occurred while searching.');
    }
    setLoading(false);
  };

  return (
    <div style={{ paddingTop: 'var(--spacing-xl)', paddingBottom: 'var(--spacing-2xl)', minHeight: '100vh' }}>
      {/* Hero Section */}
      <div style={{
        background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
        color: 'white',
        padding: 'var(--spacing-2xl) var(--spacing-lg)',
        borderRadius: 'var(--radius-xl)',
        marginBottom: 'var(--spacing-2xl)',
        textAlign: 'center',
        boxShadow: 'var(--shadow-xl)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Decorative background element */}
        <div style={{
          position: 'absolute',
          top: '-40%',
          right: '-10%',
          width: '400px',
          height: '400px',
          background: 'rgba(255, 255, 255, 0.05)',
          borderRadius: '50%',
          pointerEvents: 'none'
        }}></div>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h1 style={{ 
            fontSize: 'var(--font-size-4xl)', 
            fontWeight: '700', 
            marginBottom: 'var(--spacing-md)',
            letterSpacing: '-1px',
            color: 'white'
          }}>
            ✈️ Find & Book Your Flight
          </h1>
          <p style={{ 
            fontSize: 'var(--font-size-lg)', 
            opacity: 1,
            maxWidth: '600px',
            margin: '0 auto',
            color: 'white'
          }}>
            Discover great flight deals and book your next adventure with FlyTicket
          </p>
        </div>
      </div>

      <div className="container">
        {/* Search Box */}
        <div className="card" style={{
          padding: 'var(--spacing-2xl)',
          marginBottom: 'var(--spacing-2xl)',
          border: 'none',
          boxShadow: 'var(--shadow-lg)'
        }}>
          <div style={{ marginBottom: 'var(--spacing-lg)' }}>
            <h2 style={{ 
              color: 'var(--text-primary)', 
              marginBottom: 'var(--spacing-sm)',
              fontSize: 'var(--font-size-2xl)'
            }}>
              Search Flights
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-md)' }}>
              Enter your travel details to find the best flights
            </p>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: 'var(--spacing-lg)', alignItems: 'flex-end', marginBottom: 'var(--spacing-lg)' }}>            
            <div className="form-group" style={{ marginBottom: 0, width: '100%' }}>
              <label>From</label>
              <select 
                value={fromCity} 
                onChange={e => setFromCity(e.target.value)}
                style={{ width: '100%', height: '50px' }}
              >
                <option value="">Select departure city</option>
                {cities.map(c => <option key={c.city_id} value={c.city_id}>{c.city_name}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0, width: '100%' }}>
              <label>To</label>
              <select 
                value={toCity} 
                onChange={e => setToCity(e.target.value)}
                style={{ width: '100%', height: '50px' }}
              >
                <option value="">Select destination city</option>
                {cities.map(c => <option key={c.city_id} value={c.city_id}>{c.city_name}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0, width: '100%' }}>
              <label>Date</label>
              <input 
                type="date" 
                value={date} 
                onChange={e => setDate(e.target.value)}
                style={{ width: '100%', height: '50px' }}
              />
            </div>
            <button 
              className="btn btn-primary btn-lg" 
              onClick={handleSearch} 
              disabled={loading}
              style={{ height: '50px', minWidth: '140px' }}
            >
              {loading ? '⏳' : '🔍'} Search
            </button>
          </div>
        </div>

        {/* Results */}
        {searched && (
          <div>
            <div style={{ marginBottom: 'var(--spacing-lg)' }}>
              {flights.length > 0 ? (
                <div>
                  <h2 style={{ 
                    color: 'var(--text-primary)', 
                    fontSize: 'var(--font-size-2xl)', 
                    fontWeight: '700',
                    marginBottom: 'var(--spacing-sm)'
                  }}>
                    ✈️ {flights.length} {flights.length === 1 ? 'flight' : 'flights'} available
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-md)' }}>
                    Choose and book your preferred flight
                  </p>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: 'var(--spacing-2xl) var(--spacing-lg)' }}>
                  <p style={{ fontSize: '48px', marginBottom: 'var(--spacing-md)' }}>🤔</p>
                  <h3 style={{ color: 'var(--text-primary)', marginBottom: 'var(--spacing-sm)', fontSize: 'var(--font-size-xl)' }}>No flights found</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-md)' }}>Try searching for different dates or cities</p>
                </div>
              )}
            </div>

            {flights.length > 0 && (
              <div style={{ display: 'grid', gap: 'var(--spacing-lg)' }}>
                {flights.map(f => <FlightCard key={f.flight_id} flight={f} />)}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Home;