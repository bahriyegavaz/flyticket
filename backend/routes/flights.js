const express = require('express');
const router = express.Router();
const pool = require('../db');

async function validateFlightRules({ from_city, to_city, departure_time, arrival_time, flightId }) {
  if (!departure_time || !arrival_time) {
    return 'Departure and arrival times are required!';
  }

  if (new Date(arrival_time) <= new Date(departure_time)) {
    return 'Arrival time must be after departure time!';
  }

  if (String(from_city) === String(to_city)) {
    return 'Departure and arrival cities cannot be the same!';
  }

  const flightIdFilter = flightId ? 'AND flight_id <> $3' : '';

  const depParams = flightId ? [from_city, departure_time, flightId] : [from_city, departure_time];
  const depCheck = await pool.query(`
    SELECT 1
    FROM flights
    WHERE from_city = $1
    AND DATE_TRUNC('hour', departure_time) = DATE_TRUNC('hour', $2::timestamp)
    ${flightIdFilter}
    LIMIT 1
  `, depParams);
  if (depCheck.rows.length > 0) {
    return 'A flight already departs from this city at this hour!';
  }

  const arrParams = flightId ? [to_city, arrival_time, flightId] : [to_city, arrival_time];
  const arrCheck = await pool.query(`
    SELECT 1
    FROM flights
    WHERE to_city = $1
    AND DATE_TRUNC('hour', arrival_time) = DATE_TRUNC('hour', $2::timestamp)
    ${flightIdFilter}
    LIMIT 1
  `, arrParams);
  if (arrCheck.rows.length > 0) {
    return 'A flight already arrives at this city at this hour!';
  }

  return null;
}

// List all flights
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT f.*, c1.city_name as from_city_name, c2.city_name as to_city_name
      FROM flights f
      JOIN cities c1 ON f.from_city = c1.city_id
      JOIN cities c2 ON f.to_city = c2.city_id
      ORDER BY f.departure_time
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Search flights
router.get('/search', async (req, res) => {
  const { from_city, to_city, date } = req.query;
  try {
    const result = await pool.query(`
      SELECT f.*, c1.city_name as from_city_name, c2.city_name as to_city_name
      FROM flights f
      JOIN cities c1 ON f.from_city = c1.city_id
      JOIN cities c2 ON f.to_city = c2.city_id
      WHERE f.from_city = $1 AND f.to_city = $2
      AND DATE(f.departure_time) = $3
      AND f.seats_available > 0
    `, [from_city, to_city, date]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// List all cities
router.get('/cities/all', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM cities ORDER BY city_name');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single flight
router.get('/:id', async (req, res) => {
  try {
    const flightResult = await pool.query(`
      SELECT f.*, c1.city_name as from_city_name, c2.city_name as to_city_name
      FROM flights f
      JOIN cities c1 ON f.from_city = c1.city_id
      JOIN cities c2 ON f.to_city = c2.city_id
      WHERE f.flight_id = $1
    `, [req.params.id]);
    
    if (flightResult.rows.length === 0) return res.status(404).json({ error: 'Flight not found!' });
    
    // Get booked seats for this flight
    const seatsResult = await pool.query(
      'SELECT seat_number FROM tickets WHERE flight_id = $1',
      [req.params.id]
    );
    
    const flight = flightResult.rows[0];
    flight.booked_seats = seatsResult.rows.map(row => row.seat_number);
    
    res.json(flight);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add flight (Admin)
router.post('/', async (req, res) => {
  const { from_city, to_city, departure_time, arrival_time, price, seats_total } = req.body;
  try {
    const ruleError = await validateFlightRules({ from_city, to_city, departure_time, arrival_time });
    if (ruleError) return res.status(400).json({ error: ruleError });

    const result = await pool.query(`
      INSERT INTO flights (from_city, to_city, departure_time, arrival_time, price, seats_total, seats_available)
      VALUES ($1, $2, $3, $4, $5, $6, $6) RETURNING *
    `, [from_city, to_city, departure_time, arrival_time, price, seats_total]);
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update flight (Admin)
router.put('/:id', async (req, res) => {
  const { from_city, to_city, departure_time, arrival_time, price, seats_total, seats_available } = req.body;
  try {
    const ruleError = await validateFlightRules({
      from_city,
      to_city,
      departure_time,
      arrival_time,
      flightId: req.params.id
    });
    if (ruleError) return res.status(400).json({ error: ruleError });

    const result = await pool.query(`
      UPDATE flights SET from_city=$1, to_city=$2, departure_time=$3, arrival_time=$4,
      price=$5, seats_total=$6, seats_available=$7
      WHERE flight_id=$8 RETURNING *
    `, [from_city, to_city, departure_time, arrival_time, price, seats_total, seats_available, req.params.id]);
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete flight (Admin)
router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM flights WHERE flight_id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;