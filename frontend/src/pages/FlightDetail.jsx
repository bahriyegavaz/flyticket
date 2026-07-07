import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API = 'http://localhost:5001';

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

function FlightDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [flight, setFlight] = useState(null);
  const [bookedSeats, setBookedSeats] = useState([]);
  const [form, setForm] = useState({
    passenger_name: '',
    passenger_surname: '',
    passenger_email: '',
    passenger_phone: '',
    seat_number: ''
  });
  const [payment, setPayment] = useState({
    card_holder: '',
    card_number: '',
    expiry_date: '',
    cvc: ''
  });
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchFlight = async () => {
      try {
        const res = await axios.get(`${API}/flights/${id}`);
        setFlight(res.data);
        setBookedSeats(res.data.booked_seats || []);
        setForm({
          passenger_name: '',
          passenger_surname: '',
          passenger_email: '',
          passenger_phone: '',
          seat_number: ''
        });
        setError('');
      } catch (err) {
        setError('Failed to load flight details');
      }
    };
    fetchFlight();
  }, [id]);

  useEffect(() => {
    if (!user) return;

    setForm(prev => ({
      ...prev,
      passenger_name: user.first_name || prev.passenger_name,
      passenger_surname: user.last_name || prev.passenger_surname,
      passenger_email: user.email || prev.passenger_email,
      passenger_phone: user.phone || prev.passenger_phone,
    }));
  }, [user]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handlePaymentChange = (e) => {
    setPayment({ ...payment, [e.target.name]: e.target.value });
  };

  const simulatePayment = async () => {
    const cardNumber = payment.card_number.replace(/\s+/g, '');
    if (!payment.card_holder.trim()) {
      throw new Error('Please enter the card holder name!');
    }
    if (!/^\d{16}$/.test(cardNumber)) {
      throw new Error('Card number must be 16 digits!');
    }
    if (!/^\d{2}\/\d{2}$/.test(payment.expiry_date)) {
      throw new Error('Expiry date must be in MM/YY format!');
    }
    if (!/^\d{3}$/.test(payment.cvc)) {
      throw new Error('CVC must be 3 digits!');
    }

    setLoadingMessage('Processing payment...');
    await sleep(1800);
    return {
      status: 'approved',
      reference: `PAY-${Date.now()}`,
    };
  };

  const handleSubmit = async () => {
    if (!form.passenger_name || !form.passenger_surname || !form.passenger_email) {
      return setError('Please fill in all required fields!');
    }
    if (!form.passenger_phone) {
      return setError('Please enter your phone number!');
    }
    if (!form.seat_number) {
      return setError('Please select a seat!');
    }
    setLoading(true);
    setError('');
    try {
      const paymentResult = await simulatePayment();
      setLoadingMessage('Finalizing booking...');

      const res = await axios.post(`${API}/tickets`, {
        ...form,
        flight_id: id
      }, token ? {
        headers: { Authorization: `Bearer ${token}` }
      } : undefined);
      setBookedSeats([...bookedSeats, form.seat_number]);
      navigate('/confirmation', {
        state: {
          ticket: res.data,
          flight,
          payment: {
            ...paymentResult,
            amount: flight.price,
            provider: 'demo-simulation'
          }
        }
      });
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred.');
    }
    setLoading(false);
    setLoadingMessage('');
  };

  if (!flight) return (
    <div className="container" style={{ paddingTop: 'var(--spacing-2xl)', textAlign: 'center', minHeight: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
      <div style={{ fontSize: '48px', marginBottom: 'var(--spacing-md)' }}>✈️</div>
      <p style={{ color: 'var(--text-secondary)' }}>Loading flight details...</p>
    </div>
  );

  const formatTime = (datetime) => new Date(datetime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  const formatDate = (datetime) => new Date(datetime).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <div style={{ paddingTop: 'var(--spacing-xl)', paddingBottom: 'var(--spacing-2xl)' }}>
      <div className="container">
        
        {/* Flight Header */}
        <div style={{
          background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
          borderRadius: 'var(--radius-xl)',
          padding: 'var(--spacing-2xl)',
          color: 'white',
          marginBottom: 'var(--spacing-2xl)',
          boxShadow: 'var(--shadow-xl)',
          position: 'relative',
          overflow: 'hidden'
        }}>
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
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 'var(--spacing-xl)', marginBottom: 'var(--spacing-lg)', alignItems: 'center' }}>
              <div>
                <p style={{ fontSize: 'var(--font-size-sm)', opacity: 0.85, marginBottom: 'var(--spacing-xs)', textTransform: 'uppercase', fontWeight: '600', color: 'white' }}>From</p>
                <p style={{ fontSize: 'var(--font-size-3xl)', fontWeight: '700', marginBottom: 'var(--spacing-xs)', color: 'white' }}>{formatTime(flight.departure_time)}</p>
                <p style={{ fontSize: 'var(--font-size-lg)', opacity: 0.9, color: 'white' }}>{flight.from_city_name}</p>
              </div>
              
              <div style={{ textAlign: 'center' }}>
                <p style={{ fontSize: 'var(--font-size-sm)', opacity: 0.8, marginBottom: 'var(--spacing-sm)', textTransform: 'uppercase', color: 'white' }}>Direct Flight</p>
                <p style={{ fontSize: '40px', marginBottom: 'var(--spacing-xs)' }}>✈️</p>
                <p style={{ fontSize: 'var(--font-size-xs)', opacity: 0.8, color: 'white' }}>Non-stop</p>
              </div>
              
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontSize: 'var(--font-size-sm)', opacity: 0.85, marginBottom: 'var(--spacing-xs)', textTransform: 'uppercase', fontWeight: '600', color: 'white' }}>To</p>
                <p style={{ fontSize: 'var(--font-size-3xl)', fontWeight: '700', marginBottom: 'var(--spacing-xs)', color: 'white' }}>{formatTime(flight.arrival_time)}</p>
                <p style={{ fontSize: 'var(--font-size-lg)', opacity: 0.9, color: 'white' }}>{flight.to_city_name}</p>
              </div>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--spacing-lg)', paddingTop: 'var(--spacing-lg)', borderTop: '1px solid rgba(255,255,255,0.2)' }}>
              <div>
                <p style={{ fontSize: 'var(--font-size-xs)', opacity: 0.8, marginBottom: 'var(--spacing-xs)', textTransform: 'uppercase', fontWeight: '600', color: 'white' }}>Date</p>
                <p style={{ fontSize: 'var(--font-size-lg)', fontWeight: '600', color: 'white' }}>{formatDate(flight.departure_time)}</p>
              </div>
              <div>
                <p style={{ fontSize: 'var(--font-size-xs)', opacity: 0.8, marginBottom: 'var(--spacing-xs)', textTransform: 'uppercase', fontWeight: '600', color: 'white' }}>Price Per Seat</p>
                <p style={{ fontSize: 'var(--font-size-lg)', fontWeight: '600', color: 'white' }}>₺{flight.price}</p>
              </div>
              <div>
                <p style={{ fontSize: 'var(--font-size-xs)', opacity: 0.8, marginBottom: 'var(--spacing-xs)', textTransform: 'uppercase', fontWeight: '600', color: 'white' }}>Available Seats</p>
                <p style={{ fontSize: 'var(--font-size-lg)', fontWeight: '600', color: 'white' }}>{flight.seats_available} / {flight.seats_total}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Two Column Layout */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--spacing-2xl)', alignItems: 'start' }}>
          
          {/* Left: Seat Selection */}
          <div>
            <div className="card" style={{ marginBottom: 'var(--spacing-lg)', border: 'none' }}>
              <h2 style={{ marginBottom: 'var(--spacing-sm)', fontSize: 'var(--font-size-2xl)' }}>Select Your Seat</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--spacing-lg)' }}>Choose your preferred seat in the cabin</p>
              
              {/* Legend */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--spacing-lg)', marginBottom: 'var(--spacing-xl)', padding: 'var(--spacing-lg)', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)' }}>
                  <div style={{ width: '28px', height: '28px', background: '#a5d6ff', borderRadius: 'var(--radius-sm)', border: '2px solid #6366f1' }}></div>
                  <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)', fontWeight: '500' }}>Available</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)' }}>
                  <div style={{ width: '28px', height: '28px', background: 'var(--primary)', borderRadius: 'var(--radius-sm)' }}></div>
                  <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)', fontWeight: '500' }}>Selected</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)' }}>
                  <div style={{ width: '28px', height: '28px', background: '#d1d5db', borderRadius: 'var(--radius-sm)' }}></div>
                  <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)', fontWeight: '500' }}>Taken</span>
                </div>
              </div>

              {/* Seat Map */}
              <div style={{ overflowX: 'auto', padding: 'var(--spacing-lg)', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ display: 'inline-block', minWidth: '100%' }}>
                  {/* Column Headers */}
                  <div style={{ display: 'flex', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-lg)', paddingLeft: '50px', justifyContent: 'center' }}>
                    <div style={{ display: 'flex', gap: 'var(--spacing-md)' }}>
                      {['A', 'B', 'C'].map(col => (
                        <div key={col} style={{ width: '44px', textAlign: 'center', fontWeight: '700', color: 'var(--text-secondary)', fontSize: 'var(--font-size-md)' }}>{col}</div>
                      ))}
                    </div>
                    <div style={{ width: '20px' }}></div>
                    <div style={{ display: 'flex', gap: 'var(--spacing-md)' }}>
                      {['D', 'E', 'F'].map(col => (
                        <div key={col} style={{ width: '44px', textAlign: 'center', fontWeight: '700', color: 'var(--text-secondary)', fontSize: 'var(--font-size-md)' }}>{col}</div>
                      ))}
                    </div>
                  </div>

                  {/* Seat Rows */}
                  {[...Array(Math.ceil(flight.seats_total / 6))].map((_, rowIdx) => (
                    <div key={rowIdx} style={{ display: 'flex', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)', alignItems: 'center', justifyContent: 'center' }}>
                      <div style={{ width: '40px', textAlign: 'right', fontWeight: '700', color: 'var(--text-tertiary)', fontSize: 'var(--font-size-sm)' }}>
                        {rowIdx + 1}
                      </div>
                      
                      {/* Left Section */}
                      <div style={{ display: 'flex', gap: 'var(--spacing-md)' }}>
                        {[0, 1, 2].map(colIdx => {
                          const seatIdx = rowIdx * 6 + colIdx;
                          if (seatIdx >= flight.seats_total) return null;
                          
                          const seatNumber = `${rowIdx + 1}${String.fromCharCode(65 + colIdx)}`;
                          const isBooked = bookedSeats.includes(seatNumber);
                          const isSelected = form.seat_number === seatNumber;
                          
                          return (
                            <button
                              key={seatNumber}
                              onClick={() => !isBooked && setForm({ ...form, seat_number: seatNumber })}
                              disabled={isBooked}
                              style={{
                                width: '44px',
                                height: '44px',
                                border: isSelected ? '3px solid var(--primary)' : '2px solid var(--border-light)',
                                borderRadius: 'var(--radius-md)',
                                fontWeight: '700',
                                fontSize: 'var(--font-size-sm)',
                                cursor: isBooked ? 'not-allowed' : 'pointer',
                                background: isBooked ? '#d1d5db' : isSelected ? 'var(--primary)' : '#a5d6ff',
                                color: isSelected ? 'white' : isBooked ? 'var(--text-tertiary)' : 'var(--text-primary)',
                                transition: 'all var(--transition-fast)',
                                transform: isSelected ? 'scale(1.08)' : 'scale(1)',
                                boxShadow: isSelected ? '0 4px 12px rgba(99, 102, 241, 0.3)' : 'none'
                              }}
                            >
                              {seatNumber}
                            </button>
                          );
                        })}
                      </div>

                      {/* Aisle Gap */}
                      <div style={{ width: '20px' }}></div>

                      {/* Right Section */}
                      <div style={{ display: 'flex', gap: 'var(--spacing-md)' }}>
                        {[3, 4, 5].map(colIdx => {
                          const seatIdx = rowIdx * 6 + colIdx;
                          if (seatIdx >= flight.seats_total) return null;
                          
                          const seatNumber = `${rowIdx + 1}${String.fromCharCode(65 + colIdx)}`;
                          const isBooked = bookedSeats.includes(seatNumber);
                          const isSelected = form.seat_number === seatNumber;
                          
                          return (
                            <button
                              key={seatNumber}
                              onClick={() => !isBooked && setForm({ ...form, seat_number: seatNumber })}
                              disabled={isBooked}
                              style={{
                                width: '44px',
                                height: '44px',
                                border: isSelected ? '3px solid var(--primary)' : '2px solid var(--border-light)',
                                borderRadius: 'var(--radius-md)',
                                fontWeight: '700',
                                fontSize: 'var(--font-size-sm)',
                                cursor: isBooked ? 'not-allowed' : 'pointer',
                                background: isBooked ? '#d1d5db' : isSelected ? 'var(--primary)' : '#a5d6ff',
                                color: isSelected ? 'white' : isBooked ? 'var(--text-tertiary)' : 'var(--text-primary)',
                                transition: 'all var(--transition-fast)',
                                transform: isSelected ? 'scale(1.08)' : 'scale(1)',
                                boxShadow: isSelected ? '0 4px 12px rgba(99, 102, 241, 0.3)' : 'none'
                              }}
                            >
                              {seatNumber}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                  
                  {/* Cockpit indicator */}
                  <div style={{ textAlign: 'center', marginTop: 'var(--spacing-lg)', paddingTop: 'var(--spacing-lg)', borderTop: '2px solid rgba(0,0,0,0.1)' }}>
                    <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-tertiary)', fontWeight: '600', textTransform: 'uppercase' }}>✈️ Cockpit (Front)</p>
                  </div>
                </div>
              </div>

              {/* Selected Seat Display */}
              {form.seat_number && (
                <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)', borderRadius: 'var(--radius-md)', border: '2px solid var(--success)', textAlign: 'center' }}>
                  <p style={{ color: 'var(--success)', fontWeight: '700', fontSize: 'var(--font-size-md)' }}>
                    ✓ Seat <strong style={{ fontSize: 'var(--font-size-xl)', color: 'var(--text-primary)' }}>{form.seat_number}</strong> selected
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right: Passenger Form */}
          <div className="card" style={{ border: 'none', position: 'sticky', top: '100px' }}>
            <h2 style={{ marginBottom: 'var(--spacing-sm)', fontSize: 'var(--font-size-2xl)' }}>Passenger Details</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--spacing-lg)' }}>Complete your information</p>
            
            <div style={{ display: 'grid', gap: 'var(--spacing-lg)' }}>
              <div className="form-group">
                <label>First Name *</label>
                <input 
                  name="passenger_name" 
                  value={form.passenger_name} 
                  onChange={handleChange} 
                  placeholder="John" 
                />
              </div>
              
              <div className="form-group">
                <label>Last Name *</label>
                <input 
                  name="passenger_surname" 
                  value={form.passenger_surname} 
                  onChange={handleChange} 
                  placeholder="Doe" 
                />
              </div>
              
              <div className="form-group">
                <label>Email *</label>
                <input 
                  name="passenger_email" 
                  value={form.passenger_email} 
                  onChange={handleChange} 
                  placeholder="john@example.com" 
                  type="email" 
                />
              </div>

              <div className="form-group">
                <label>Phone *</label>
                <input 
                  name="passenger_phone" 
                  value={form.passenger_phone} 
                  onChange={handleChange} 
                  placeholder="+90 5xx xxx xx xx" 
                  type="tel" 
                />
              </div>

              {!user && (
                <div className="alert alert-info" style={{ marginBottom: 'var(--spacing-lg)' }}>
                  💡 Login to autofill your passenger details automatically, or continue filling the form manually.
                  <div style={{ display: 'flex', gap: 'var(--spacing-sm)', marginTop: 'var(--spacing-sm)', flexWrap: 'wrap' }}>
                    <Link to="/login" className="btn btn-secondary" style={{ textDecoration: 'none' }}>Login</Link>
                    <Link to="/register" className="btn btn-primary" style={{ textDecoration: 'none' }}>Register</Link>
                  </div>
                </div>
              )}

              {user && (
                <div className="alert alert-success" style={{ marginBottom: 'var(--spacing-lg)' }}>
                  ✅ Autofill active for <strong>{user.first_name} {user.last_name}</strong>
                </div>
              )}

              <div style={{ padding: 'var(--spacing-lg)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', background: 'var(--bg-tertiary)' }}>
                <h3 style={{ marginBottom: 'var(--spacing-sm)', fontSize: 'var(--font-size-lg)', fontWeight: '700' }}>Payment Simulation</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)', marginBottom: 'var(--spacing-md)' }}>This is a test payment step. No real charge will be made.</p>

                <div className="form-group">
                  <label>Card Holder *</label>
                  <input
                    name="card_holder"
                    value={payment.card_holder}
                    onChange={handlePaymentChange}
                    placeholder="JOHN DOE"
                  />
                </div>

                <div className="form-group">
                  <label>Card Number *</label>
                  <input
                    name="card_number"
                    value={payment.card_number}
                    onChange={handlePaymentChange}
                    placeholder="4242 4242 4242 4242"
                    inputMode="numeric"
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)' }}>
                  <div className="form-group">
                    <label>Expiry *</label>
                    <input
                      name="expiry_date"
                      value={payment.expiry_date}
                      onChange={handlePaymentChange}
                      placeholder="MM/YY"
                    />
                  </div>
                  <div className="form-group">
                    <label>CVC *</label>
                    <input
                      name="cvc"
                      value={payment.cvc}
                      onChange={handlePaymentChange}
                      placeholder="123"
                      inputMode="numeric"
                    />
                  </div>
                </div>
              </div>

              {error && <div className="alert alert-error" style={{ marginBottom: 'var(--spacing-lg)' }}>⚠️ {error}</div>}
              
              <button 
                className="btn btn-primary btn-block" 
                onClick={handleSubmit} 
                disabled={loading}
                style={{ padding: 'var(--spacing-lg)', fontSize: 'var(--font-size-md)', fontWeight: '700' }}
              >
                {loading ? loadingMessage || '⏳ Booking...' : '💳 Pay & Complete Booking'}
              </button>
            </div>

            {/* Booking Summary */}
            <div style={{ marginTop: 'var(--spacing-lg)', paddingTop: 'var(--spacing-lg)', borderTop: '1px solid var(--border)' }}>
              <h3 style={{ fontSize: 'var(--font-size-md)', marginBottom: 'var(--spacing-md)', fontWeight: '700' }}>Booking Summary</h3>
              <div style={{ display: 'grid', gap: 'var(--spacing-sm)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Seat:</span>
                  <span style={{ fontWeight: '700', color: 'var(--primary)' }}>{form.seat_number || '—'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Price:</span>
                  <span style={{ fontWeight: '700' }}>₺{flight.price}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FlightDetail;