# FlyTicket ✈️

A full-stack flight booking web application for Turkish domestic flights. Users can search and book flights between all 81 cities of Türkiye. Admins can manage flights through a protected dashboard.

## Technologies Used

- **Frontend:** React, React Router DOM, Axios, jsPDF
- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL
- **Other:** bcryptjs (password hashing), CORS, dotenv

## Features

### User Side
- User login/register with JWT-based auth
- Logged-in user profile autofills booking form fields
- Search flights by origin, destination, and date
- View available flights with price and seat info
- Book a ticket by entering passenger information
- Download E-Ticket as PDF after booking

### Admin Side
- Secure admin login (password hashed with bcryptjs)
- Add, edit, delete flights
- View all bookings
- Flight scheduling rules enforced on both frontend and backend:
  - No two flights can depart from the same city at the same hour
  - No two flights can arrive at the same city at the same hour
  - Arrival time must be after departure time
  - Departure and arrival cities cannot be the same

## Project Structure
flyticket/
├── backend/
│   ├── routes/
│   │   ├── flights.js
│   │   ├── tickets.js
│   │   └── admin.js
│   ├── db.js
│   ├── server.js
│   ├── .env
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── FlightCard.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── FlightDetail.jsx
│   │   │   ├── Confirmation.jsx
│   │   │   ├── AdminLogin.jsx
│   │   │   ├── AdminDashboard.jsx
│   │   │   └── AdminFlightForm.jsx
│   │   ├── App.js
│   │   └── index.css
│   └── package.json
├── flyticket_dump.sql
└── README.md

## Data Model

- `users`: stores authenticated passengers (`first_name`, `last_name`, `email`, `phone`, `password`).
- `tickets`: stores booking snapshots and has an optional `user_id` foreign key.
- Relation: one `user` can have many `tickets` (`users.id -> tickets.user_id`).
- Ticket passenger data is still stored as a snapshot so booking history stays readable even if the user profile changes later.

## Authentication Flow

1. User registers or logs in with email and password.
2. Backend returns a JWT token and the user profile.
3. Frontend stores the token and user in localStorage.
4. When the user opens the flight detail page, the booking form autofills from the saved user state or `/auth/me`.
5. Booking requests send the JWT token so the backend can attach `user_id` to the created ticket.

## How to Run

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL 15

### 1. Database Setup

Start PostgreSQL and run the following:

```sql
CREATE DATABASE flyticket;
CREATE USER flyuser WITH PASSWORD 'flypass123';
GRANT ALL PRIVILEGES ON DATABASE flyticket TO flyuser;
```

Then restore the database from the dump file:

```bash
psql -U flyuser flyticket < flyticket_dump.sql
```

### 2. Backend Setup

Create `backend/.env` from the example below if you don't already have one:

```bash
cp backend/.env.example backend/.env
```

If you use a different PostgreSQL database name or credentials, update those values in `backend/.env`.

Set `JWT_SECRET` in `backend/.env` if you want to override the default development secret.

For e-ticket email sending, use Gmail SMTP in `backend/.env` and fill the matching variables from `backend/.env.example`.

Use these values:

```bash
EMAIL_PROVIDER=smtp
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your@gmail.com
SMTP_PASS=your_gmail_app_password
SMTP_FROM="FlyTicket <your@gmail.com>"
```

```bash
cd backend
npm install
node server.js
```

Backend runs on: **http://localhost:5001**

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
npm start
```

Frontend runs on: **http://localhost:3000**

## Admin Login

| Field    | Value    |
|----------|----------|
| Username | admin    |
| Password | admin123 |
| URL      | http://localhost:3000/admin |

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /flights | List all flights |
| GET | /flights/search | Search flights by city and date |
| GET | /flights/:id | Get single flight |
| POST | /flights | Create flight (Admin) |
| PUT | /flights/:id | Update flight (Admin) |
| DELETE | /flights/:id | Delete flight (Admin) |
| GET | /flights/cities/all | List all 81 cities |
| POST | /tickets | Book a ticket |
| GET | /tickets | List all tickets (Admin) |
| GET | /tickets/:email | Get tickets by email |
| POST | /admin/login | Admin login |

## Database Export

The `flyticket_dump.sql` file contains the full PostgreSQL database dump including all tables, cities, and flight data.
