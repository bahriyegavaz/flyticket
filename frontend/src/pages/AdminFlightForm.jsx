import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';

const API = 'http://localhost:5001';

function AdminFlightForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  const [cities, setCities] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    from_city: '',
    to_city: '',
    departure_time: '',
    arrival_time: '',
    price: '',
    seats_total: ''
  });

  useEffect(() => {
    if (!localStorage.getItem('isAdmin')) return navigate('/admin');
    axios.get(`${API}/flights/cities/all`).then(res => setCities(res.data));
    if (isEdit) {
      axios.get(`${API}/flights/${id}`).then(res => {
        const f = res.data;
        setForm({
          from_city: f.from_city,
          to_city: f.to_city,
          departure_time: f.departure_time.slice(0, 16),
          arrival_time: f.arrival_time.slice(0, 16),
          price: f.price,
          seats_total: f.seats_total
        });
      });
    }
  }, []);

  const handleSubmit = async () => {
    if (!form.from_city || !form.to_city || !form.departure_time || !form.arrival_time || !form.price || !form.seats_total) {
      return setError('Please fill in all fields!');
    }

    if (form.from_city === form.to_city) {
      return setError('Departure and arrival cities cannot be the same!');
    }

    const departureDate = new Date(form.departure_time);
    const arrivalDate = new Date(form.arrival_time);

    if (Number.isNaN(departureDate.getTime()) || Number.isNaN(arrivalDate.getTime())) {
      return setError('Please enter valid departure and arrival times!');
    }

    if (arrivalDate <= departureDate) {
      return setError('Arrival time must be after departure time!');
    }

    setLoading(true);
    try {
      if (isEdit) {
        await axios.put(`${API}/flights/${id}`, form);
      } else {
        await axios.post(`${API}/flights`, form);
      }
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred.');
    }
    setLoading(false);
  };

  return (
    <div style={{ paddingTop: 'var(--spacing-xl)', paddingBottom: 'var(--spacing-2xl)', minHeight: '100vh' }}>
      <div className="container">
        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
          {/* Header */}
          <div style={{ marginBottom: 'var(--spacing-2xl)' }}>
            <button 
              className="btn btn-secondary"
              onClick={() => navigate('/admin/dashboard')}
              style={{ marginBottom: 'var(--spacing-lg)' }}
            >
              ← Back to Dashboard
            </button>
            <h1 style={{ fontSize: 'var(--font-size-3xl)', marginBottom: 'var(--spacing-sm)' }}>
              {isEdit ? '✈️ Edit Flight' : '✈️ Add New Flight'}
            </h1>
            <p style={{ color: 'var(--text-secondary)' }}>
              {isEdit ? 'Update flight information' : 'Create a new flight for the system'}
            </p>
          </div>

          {/* Form Card */}
          <div className="card" style={{ border: 'none', boxShadow: 'var(--shadow-lg)' }}>
            <div style={{ display: 'grid', gap: 'var(--spacing-lg)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-lg)' }}>
                <div className="form-group">
                  <label>From *</label>
                  <select 
                    value={form.from_city} 
                    onChange={e => setForm({ ...form, from_city: e.target.value })}
                  >
                    <option value="">Select departure city</option>
                    {cities.map(c => <option key={c.city_id} value={c.city_id}>{c.city_name}</option>)}
                  </select>
                </div>
                
                <div className="form-group">
                  <label>To *</label>
                  <select 
                    value={form.to_city} 
                    onChange={e => setForm({ ...form, to_city: e.target.value })}
                  >
                    <option value="">Select destination city</option>
                    {cities.map(c => <option key={c.city_id} value={c.city_id}>{c.city_name}</option>)}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Departure Time *</label>
                <input 
                  type="datetime-local" 
                  value={form.departure_time} 
                  onChange={e => setForm({ ...form, departure_time: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Arrival Time *</label>
                <input 
                  type="datetime-local" 
                  value={form.arrival_time} 
                  onChange={e => setForm({ ...form, arrival_time: e.target.value })}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-lg)' }}>
                <div className="form-group">
                  <label>Price (₺) *</label>
                  <input 
                    type="number" 
                    value={form.price} 
                    onChange={e => setForm({ ...form, price: e.target.value })}
                    placeholder="500"
                    min="1"
                  />
                </div>
                
                <div className="form-group">
                  <label>Total Seats *</label>
                  <input 
                    type="number" 
                    value={form.seats_total} 
                    onChange={e => setForm({ ...form, seats_total: e.target.value })}
                    placeholder="180"
                    min="1"
                  />
                </div>
              </div>

              {error && <div className="alert alert-error">{error}</div>}

              {/* Action Buttons */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-lg)', marginTop: 'var(--spacing-lg)' }}>
                <button 
                  className="btn btn-primary btn-block btn-lg" 
                  onClick={handleSubmit} 
                  disabled={loading}
                  style={{ fontWeight: '700' }}
                >
                  {loading ? '⏳ Saving...' : isEdit ? '💾 Update Flight' : '✓ Add Flight'}
                </button>
                <button 
                  className="btn btn-secondary btn-block btn-lg"
                  onClick={() => navigate('/admin/dashboard')}
                  disabled={loading}
                  style={{ fontWeight: '700' }}
                >
                  ✕ Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminFlightForm;