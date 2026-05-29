import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API = 'http://localhost:5001';

function AdminDashboard() {
  const navigate = useNavigate();
  const [flights, setFlights] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [activeTab, setActiveTab] = useState('flights');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem('isAdmin')) {
      navigate('/admin');
      return;
    }
    fetchFlights();
    fetchTickets();
  }, []);

  const fetchFlights = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/flights`);
      setFlights(res.data);
    } catch (error) {
      console.error("Flights fetch error:", error);
    }
    setLoading(false);
  };

  const fetchTickets = async () => {
    try {
      const res = await axios.get(`${API}/tickets`);
      setTickets(res.data);
    } catch (error) {
      console.error("Tickets fetch error:", error);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this flight?')) return;
    try {
      await axios.delete(`${API}/flights/${id}`);
      fetchFlights();
    } catch (error) {
      console.error("Delete error:", error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('isAdmin');
    navigate('/admin');
  };

  const formatTime = (datetime) => new Date(datetime).toLocaleString('en-US', { 
    month: 'short', 
    day: 'numeric', 
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });

  const totalRevenue = flights.reduce((sum, f) => sum + (f.price * (f.seats_total - f.seats_available)), 0);
  const totalBookings = tickets.length;
  const availableSeats = flights.reduce((sum, f) => sum + f.seats_available, 0);

  return (
    <div style={{ paddingTop: 'var(--spacing-xl)', paddingBottom: 'var(--spacing-2xl)', minHeight: '100vh', background: 'var(--bg-secondary)' }}>
      <div className="container">
        
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--spacing-2xl)', gap: 'var(--spacing-lg)', flexWrap: 'wrap' }}>
          <div>
            <h1 style={{ fontSize: 'var(--font-size-4xl)', marginBottom: 'var(--spacing-sm)' }}>Admin Dashboard</h1>
            <p style={{ color: 'var(--text-secondary)' }}>Manage flights and bookings</p>
          </div>
          <div style={{ display: 'flex', gap: 'var(--spacing-md)', flexWrap: 'wrap' }}>
            <button 
              className="btn btn-success"
              onClick={() => navigate('/admin/flight/new')}
              style={{ fontWeight: '600' }}
            >
              ✈️ Add Flight
            </button>
            <button 
              className="btn btn-danger"
              onClick={handleLogout}
              style={{ fontWeight: '600' }}
            >
              🚪 Logout
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 'var(--spacing-lg)', marginBottom: 'var(--spacing-2xl)' }}>
          {/* Flights Card */}
          <div className="card" style={{ border: 'none', boxShadow: 'var(--shadow-md)', background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <p style={{ color: 'var(--text-tertiary)', fontSize: 'var(--font-size-sm)', fontWeight: '600', marginBottom: 'var(--spacing-xs)', textTransform: 'uppercase' }}>Total Flights</p>
                <p style={{ fontSize: 'var(--font-size-3xl)', fontWeight: '700', color: 'var(--primary)', marginBottom: 'var(--spacing-xs)' }}>{flights.length}</p>
                <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>Active listings</p>
              </div>
              <div style={{ fontSize: '32px' }}>✈️</div>
            </div>
          </div>

          {/* Bookings Card */}
          <div className="card" style={{ border: 'none', boxShadow: 'var(--shadow-md)', background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <p style={{ color: 'var(--text-tertiary)', fontSize: 'var(--font-size-sm)', fontWeight: '600', marginBottom: 'var(--spacing-xs)', textTransform: 'uppercase' }}>Total Bookings</p>
                <p style={{ fontSize: 'var(--font-size-3xl)', fontWeight: '700', color: '#b45309', marginBottom: 'var(--spacing-xs)' }}>{totalBookings}</p>
                <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>Confirmed tickets</p>
              </div>
              <div style={{ fontSize: '32px' }}>🎫</div>
            </div>
          </div>

          {/* Revenue Card */}
          <div className="card" style={{ border: 'none', boxShadow: 'var(--shadow-md)', background: 'linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <p style={{ color: 'var(--text-tertiary)', fontSize: 'var(--font-size-sm)', fontWeight: '600', marginBottom: 'var(--spacing-xs)', textTransform: 'uppercase' }}>Revenue</p>
                <p style={{ fontSize: 'var(--font-size-3xl)', fontWeight: '700', color: 'var(--success)', marginBottom: 'var(--spacing-xs)' }}>₺{totalRevenue.toLocaleString('tr-TR')}</p>
                <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>Total earned</p>
              </div>
              <div style={{ fontSize: '32px' }}>💰</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ marginBottom: 'var(--spacing-lg)', display: 'flex', gap: 'var(--spacing-lg)', borderBottom: '2px solid var(--border)' }}>
          <button
            onClick={() => setActiveTab('flights')}
            style={{
              padding: 'var(--spacing-md) var(--spacing-lg)',
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              fontSize: 'var(--font-size-md)',
              fontWeight: '700',
              color: activeTab === 'flights' ? 'var(--primary)' : 'var(--text-tertiary)',
              borderBottom: activeTab === 'flights' ? '3px solid var(--primary)' : 'none',
              transition: 'all var(--transition-base)',
              marginBottom: '-2px'
            }}
          >
            ✈️ Flights ({flights.length})
          </button>
          <button
            onClick={() => setActiveTab('tickets')}
            style={{
              padding: 'var(--spacing-md) var(--spacing-lg)',
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              fontSize: 'var(--font-size-md)',
              fontWeight: '700',
              color: activeTab === 'tickets' ? 'var(--primary)' : 'var(--text-tertiary)',
              borderBottom: activeTab === 'tickets' ? '3px solid var(--primary)' : 'none',
              transition: 'all var(--transition-base)',
              marginBottom: '-2px'
            }}
          >
            🎫 Bookings ({tickets.length})
          </button>
        </div>

        {/* Flights Tab */}
        {activeTab === 'flights' && (
          <div className="card" style={{ border: 'none', boxShadow: 'var(--shadow-md)', padding: 0, overflow: 'hidden' }}>
            {flights.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 'var(--spacing-2xl) var(--spacing-lg)' }}>
                <p style={{ fontSize: '48px', marginBottom: 'var(--spacing-md)' }}>✈️</p>
                <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-md)', marginBottom: 'var(--spacing-lg)' }}>
                  No flights yet. 
                  <button 
                    onClick={() => navigate('/admin/flight/new')} 
                    style={{ color: 'var(--primary)', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline', marginLeft: 'var(--spacing-sm)', fontWeight: '600' }}
                  >
                    Create one
                  </button>
                </p>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-tertiary)', borderBottom: '2px solid var(--border)' }}>
                      <th style={{ padding: 'var(--spacing-md)', textAlign: 'left', color: 'var(--text-secondary)', fontWeight: '700', fontSize: 'var(--font-size-sm)' }}>ID</th>
                      <th style={{ padding: 'var(--spacing-md)', textAlign: 'left', color: 'var(--text-secondary)', fontWeight: '700', fontSize: 'var(--font-size-sm)' }}>From → To</th>
                      <th style={{ padding: 'var(--spacing-md)', textAlign: 'left', color: 'var(--text-secondary)', fontWeight: '700', fontSize: 'var(--font-size-sm)' }}>Departure</th>
                      <th style={{ padding: 'var(--spacing-md)', textAlign: 'left', color: 'var(--text-secondary)', fontWeight: '700', fontSize: 'var(--font-size-sm)' }}>Price</th>
                      <th style={{ padding: 'var(--spacing-md)', textAlign: 'left', color: 'var(--text-secondary)', fontWeight: '700', fontSize: 'var(--font-size-sm)' }}>Seats</th>
                      <th style={{ padding: 'var(--spacing-md)', textAlign: 'left', color: 'var(--text-secondary)', fontWeight: '700', fontSize: 'var(--font-size-sm)' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {flights.map(f => (
                      <tr 
                        key={f.flight_id} 
                        style={{ borderBottom: '1px solid var(--border)', transition: 'background var(--transition-fast)' }}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-tertiary)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                      >
                        <td style={{ padding: 'var(--spacing-md)', color: 'var(--primary)', fontWeight: '700', fontSize: 'var(--font-size-md)' }}>#{f.flight_id}</td>
                        <td style={{ padding: 'var(--spacing-md)', color: 'var(--text-primary)', fontWeight: '600' }}>{f.from_city_name} → {f.to_city_name}</td>
                        <td style={{ padding: 'var(--spacing-md)', color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>{formatTime(f.departure_time)}</td>
                        <td style={{ padding: 'var(--spacing-md)', color: 'var(--text-primary)', fontWeight: '700' }}>₺{f.price.toLocaleString('tr-TR')}</td>
                        <td style={{ padding: 'var(--spacing-md)', fontWeight: '700' }}>
                          <span style={{ color: f.seats_available > 0 ? 'var(--success)' : 'var(--danger)' }}>
                            {f.seats_available}/{f.seats_total}
                          </span>
                        </td>
                        <td style={{ padding: 'var(--spacing-md)' }}>
                          <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
                            <button 
                              className="btn btn-warning btn-sm"
                              onClick={() => navigate(`/admin/flight/edit/${f.flight_id}`)}
                              style={{ fontSize: 'var(--font-size-xs)', padding: 'var(--spacing-sm) var(--spacing-md)' }}
                            >
                              Edit
                            </button>
                            <button 
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDelete(f.flight_id)}
                              style={{ fontSize: 'var(--font-size-xs)', padding: 'var(--spacing-sm) var(--spacing-md)' }}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Bookings Tab */}
        {activeTab === 'tickets' && (
          <div className="card" style={{ border: 'none', boxShadow: 'var(--shadow-md)', padding: 0, overflow: 'hidden' }}>
            {tickets.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 'var(--spacing-2xl) var(--spacing-lg)' }}>
                <p style={{ fontSize: '48px', marginBottom: 'var(--spacing-md)' }}>🎫</p>
                <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-md)' }}>No bookings yet</p>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-tertiary)', borderBottom: '2px solid var(--border)' }}>
                      <th style={{ padding: 'var(--spacing-md)', textAlign: 'left', color: 'var(--text-secondary)', fontWeight: '700', fontSize: 'var(--font-size-sm)' }}>ID</th>
                      <th style={{ padding: 'var(--spacing-md)', textAlign: 'left', color: 'var(--text-secondary)', fontWeight: '700', fontSize: 'var(--font-size-sm)' }}>Passenger</th>
                      <th style={{ padding: 'var(--spacing-md)', textAlign: 'left', color: 'var(--text-secondary)', fontWeight: '700', fontSize: 'var(--font-size-sm)' }}>Email</th>
                      <th style={{ padding: 'var(--spacing-md)', textAlign: 'left', color: 'var(--text-secondary)', fontWeight: '700', fontSize: 'var(--font-size-sm)' }}>Flight</th>
                      <th style={{ padding: 'var(--spacing-md)', textAlign: 'left', color: 'var(--text-secondary)', fontWeight: '700', fontSize: 'var(--font-size-sm)' }}>Seat</th>
                      <th style={{ padding: 'var(--spacing-md)', textAlign: 'left', color: 'var(--text-secondary)', fontWeight: '700', fontSize: 'var(--font-size-sm)' }}>Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tickets.map(t => (
                      <tr 
                        key={t.ticket_id} 
                        style={{ borderBottom: '1px solid var(--border)', transition: 'background var(--transition-fast)' }}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-tertiary)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                      >
                        <td style={{ padding: 'var(--spacing-md)', color: 'var(--primary)', fontWeight: '700' }}>#{t.ticket_id}</td>
                        <td style={{ padding: 'var(--spacing-md)', color: 'var(--text-primary)', fontWeight: '600' }}>{t.passenger_name} {t.passenger_surname}</td>
                        <td style={{ padding: 'var(--spacing-md)', color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>{t.passenger_email}</td>
                        <td style={{ padding: 'var(--spacing-md)', color: 'var(--text-primary)', fontWeight: '600' }}>{t.from_city_name} → {t.to_city_name}</td>
                        <td style={{ padding: 'var(--spacing-md)', fontWeight: '700', color: 'var(--primary)' }}>{t.seat_number || '—'}</td>
                        <td style={{ padding: 'var(--spacing-md)', color: 'var(--text-primary)', fontWeight: '700' }}>₺{t.price.toLocaleString('tr-TR')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;