const express = require('express');
const cors = require('cors');
require('dotenv').config();

const pool = require('./db');
const flightsRouter = require('./routes/flights');
const ticketsRouter = require('./routes/tickets');
const adminRouter = require('./routes/admin');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/flights', flightsRouter);
app.use('/tickets', ticketsRouter);
app.use('/admin', adminRouter);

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

const PORT = process.env.PORT || 5000;

ensureFlightSchedulingRules()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error('Failed to apply flight scheduling rules:', err.message);
    process.exit(1);
  });