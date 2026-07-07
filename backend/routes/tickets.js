const express = require('express');
const router = express.Router();
const pool = require('../db');
const { sendTicketEmail } = require('../services/email');
const { optionalAuth } = require('../middleware/auth');

// Book a ticket
router.post('/', optionalAuth, async (req, res) => {
  const {
    passenger_name,
    passenger_surname,
    passenger_email,
    passenger_phone,
    flight_id,
    seat_number,
  } = req.body;
  try {
    // Check if flight exists
    const flight = await pool.query(`
      SELECT f.*, c1.city_name as from_city_name, c2.city_name as to_city_name
      FROM flights f
      JOIN cities c1 ON f.from_city = c1.city_id
      JOIN cities c2 ON f.to_city = c2.city_id
      WHERE f.flight_id = $1
    `, [flight_id]);
    if (flight.rows.length === 0) return res.status(404).json({ error: 'Flight not found!' });

    // Check if seat is already taken
    if (seat_number) {
      const seatCheck = await pool.query(
        'SELECT * FROM tickets WHERE flight_id = $1 AND seat_number = $2',
        [flight_id, seat_number]
      );
      if (seatCheck.rows.length > 0) return res.status(400).json({ error: 'This seat is already taken! Please choose another seat.' });
    }

    let resolvedPassenger = {
      passenger_name,
      passenger_surname,
      passenger_email,
      passenger_phone,
    };

    if (req.user?.id) {
      const userResult = await pool.query(
        'SELECT id, first_name, last_name, email, phone FROM users WHERE id = $1',
        [req.user.id]
      );

      if (userResult.rows[0]) {
        const user = userResult.rows[0];
        resolvedPassenger = {
          passenger_name: passenger_name || user.first_name,
          passenger_surname: passenger_surname || user.last_name,
          passenger_email: passenger_email || user.email,
          passenger_phone: passenger_phone || user.phone,
        };
      }
    }

    if (!resolvedPassenger.passenger_name || !resolvedPassenger.passenger_surname || !resolvedPassenger.passenger_email || !resolvedPassenger.passenger_phone) {
      return res.status(400).json({ error: 'Please fill in all passenger fields!' });
    }

    // Create ticket
    const ticket = await pool.query(`
      INSERT INTO tickets (user_id, passenger_name, passenger_surname, passenger_email, passenger_phone, flight_id, seat_number)
      VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *
    `, [
      req.user?.id || null,
      resolvedPassenger.passenger_name,
      resolvedPassenger.passenger_surname,
      resolvedPassenger.passenger_email,
      resolvedPassenger.passenger_phone,
      flight_id,
      seat_number,
    ]);

    // Decrease available seats if seat was booked
    if (seat_number) {
      await pool.query(
        'UPDATE flights SET seats_available = seats_available - 1 WHERE flight_id = $1',
        [flight_id]
      );
    }

    let emailSent = false;
    try {
      const emailResult = await sendTicketEmail({
        ticket: ticket.rows[0],
        flight: flight.rows[0],
      });
      emailSent = emailResult.sent;
    } catch (emailError) {
      console.error('Ticket email failed:', emailError.message);
    }

    res.json({ ...ticket.rows[0], emailSent });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get available seats for a flight
router.get('/seats/:flight_id', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT seat_number FROM tickets WHERE flight_id = $1',
      [req.params.flight_id]
    );
    const bookedSeats = result.rows.map(row => row.seat_number);
    res.json({ bookedSeats });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get tickets by email
router.get('/:email', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT t.*, f.departure_time, f.arrival_time, f.price,
      c1.city_name as from_city_name, c2.city_name as to_city_name
      FROM tickets t
      JOIN flights f ON t.flight_id = f.flight_id
      JOIN cities c1 ON f.from_city = c1.city_id
      JOIN cities c2 ON f.to_city = c2.city_id
      WHERE t.passenger_email = $1
    `, [req.params.email]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all tickets (Admin)
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT t.*, f.departure_time, f.arrival_time, f.price,
      c1.city_name as from_city_name, c2.city_name as to_city_name
      FROM tickets t
      JOIN flights f ON t.flight_id = f.flight_id
      JOIN cities c1 ON f.from_city = c1.city_id
      JOIN cities c2 ON f.to_city = c2.city_id
      ORDER BY t.ticket_id DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;