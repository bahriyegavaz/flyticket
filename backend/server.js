const express = require('express');
const cors = require('cors');
require('dotenv').config();

const pool = require('./db');
const flightsRouter = require('./routes/flights');
const ticketsRouter = require('./routes/tickets');
const adminRouter = require('./routes/admin');
const authRouter = require('./routes/auth');

const app = express();

const CLEANUP_INTERVAL_MS = 24 * 60 * 60 * 1000;

app.use(cors());
app.use(express.json());

app.use('/flights', flightsRouter);
app.use('/tickets', ticketsRouter);
app.use('/admin', adminRouter);
app.use('/auth', authRouter);

async function cleanupExpiredFlights() {
  await pool.query('BEGIN');

  try {
    const expiredFlights = await pool.query(`
      SELECT f.flight_id
      FROM flights f
      WHERE f.departure_time < NOW();
    `);

    if (expiredFlights.rowCount === 0) {
      await pool.query('COMMIT');
      console.log('No expired flights to clean up.');
      return 0;
    }

    const expiredFlightIds = expiredFlights.rows.map(row => row.flight_id);

    await pool.query(`
      DELETE FROM tickets
      WHERE flight_id = ANY($1::int[]);
    `, [expiredFlightIds]);

    const result = await pool.query(`
      DELETE FROM flights
      WHERE flight_id = ANY($1::int[])
      RETURNING flight_id, departure_time;
    `, [expiredFlightIds]);

    await pool.query('COMMIT');

    console.log(`Cleaned up ${result.rowCount} expired flights and their tickets.`);

    return result.rowCount;
  } catch (err) {
    await pool.query('ROLLBACK');
    throw err;
  }
}

async function ensureUserAuthSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      first_name VARCHAR(100) NOT NULL,
      last_name VARCHAR(100) NOT NULL,
      email VARCHAR(100) NOT NULL UNIQUE,
      phone VARCHAR(20) NOT NULL,
      password VARCHAR(255) NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    ALTER TABLE tickets
    ADD COLUMN IF NOT EXISTS user_id INTEGER;
  `);

  await pool.query(`
    ALTER TABLE tickets
    ADD COLUMN IF NOT EXISTS passenger_phone VARCHAR(20);
  `);

  await pool.query(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'tickets_user_id_fkey'
      ) THEN
        ALTER TABLE tickets
        ADD CONSTRAINT tickets_user_id_fkey
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE SET NULL;
      END IF;
    END $$;
  `);
}

async function ensureFlightSchedulingRules() {
  await pool.query(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'flights_arrival_after_departure_check'
      ) THEN
        ALTER TABLE flights
        ADD CONSTRAINT flights_arrival_after_departure_check
        CHECK (arrival_time > departure_time);
      END IF;
    END $$;
  `);

  await pool.query(`
    CREATE OR REPLACE FUNCTION validate_flight_scheduling_rules()
    RETURNS trigger AS $$
    BEGIN
      IF NEW.arrival_time <= NEW.departure_time THEN
        RAISE EXCEPTION 'Arrival time must be after departure time!';
      END IF;

      IF NEW.from_city = NEW.to_city THEN
        RAISE EXCEPTION 'Departure and arrival cities cannot be the same!';
      END IF;

      IF EXISTS (
        SELECT 1
        FROM flights
        WHERE from_city = NEW.from_city
          AND DATE_TRUNC('hour', departure_time) = DATE_TRUNC('hour', NEW.departure_time)
          AND flight_id <> COALESCE(NEW.flight_id, -1)
      ) THEN
        RAISE EXCEPTION 'A flight already departs from this city at this hour!';
      END IF;

      IF EXISTS (
        SELECT 1
        FROM flights
        WHERE to_city = NEW.to_city
          AND DATE_TRUNC('hour', arrival_time) = DATE_TRUNC('hour', NEW.arrival_time)
          AND flight_id <> COALESCE(NEW.flight_id, -1)
      ) THEN
        RAISE EXCEPTION 'A flight already arrives at this city at this hour!';
      END IF;

      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;
  `);

  await pool.query(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1
        FROM pg_trigger
        WHERE tgname = 'trg_validate_flight_scheduling_rules'
      ) THEN
        CREATE TRIGGER trg_validate_flight_scheduling_rules
        BEFORE INSERT OR UPDATE ON flights
        FOR EACH ROW
        EXECUTE FUNCTION validate_flight_scheduling_rules();
      END IF;
    END $$;
  `);
}

const PORT = process.env.PORT || 5001;

ensureFlightSchedulingRules()
  .then(() => ensureUserAuthSchema())
  .then(() => {
    cleanupExpiredFlights().catch(err => {
      console.error('Failed to clean up expired flights:', err.message);
    });

    setInterval(() => {
      cleanupExpiredFlights().catch(err => {
        console.error('Failed to clean up expired flights:', err.message);
      });
    }, CLEANUP_INTERVAL_MS);

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error('Failed to apply flight scheduling rules:', err.message);
    process.exit(1);
  });