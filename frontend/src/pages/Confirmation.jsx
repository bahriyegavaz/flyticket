import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import jsPDF from 'jspdf';

function Confirmation() {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state) return (
    <div className="container" style={{ paddingTop: 'var(--spacing-2xl)', minHeight: '400px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ marginBottom: 'var(--spacing-lg)' }}>No booking information found.</p>
      <button className="btn btn-primary" onClick={() => navigate('/')}>← Go Home</button>
    </div>
  );

  const { ticket, flight, payment } = state;
  const emailSent = ticket?.emailSent;
  const formatTime = (datetime) => new Date(datetime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  const formatDate = (datetime) => new Date(datetime).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

  const turkishToEnglish = (str) => {
    return str
      .replace(/İ/g, 'I')
      .replace(/ı/g, 'i')
      .replace(/Ş/g, 'S')
      .replace(/ş/g, 's')
      .replace(/Ç/g, 'C')
      .replace(/ç/g, 'c')
      .replace(/Ğ/g, 'G')
      .replace(/ğ/g, 'g')
      .replace(/Ü/g, 'U')
      .replace(/ü/g, 'u')
      .replace(/Ö/g, 'O')
      .replace(/ö/g, 'o');
  };

  const handleDownload = () => {
    const doc = new jsPDF();

    doc.setFillColor(99, 102, 241);
    doc.rect(0, 0, 210, 45, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('FlyTicket E-Ticket', 105, 25, { align: 'center' });

    doc.setFillColor(16, 185, 129);
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.roundedRect(80, 50, 50, 10, 3, 3, 'F');
    doc.text('BOOKING CONFIRMED', 105, 58, { align: 'center' });

    doc.setTextColor(30, 41, 59);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('PASSENGER INFORMATION', 20, 80);
    doc.setDrawColor(99, 102, 241);
    doc.line(20, 82, 190, 82);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text('Passenger Name', 20, 92);
    doc.text('Email', 20, 102);
    doc.text('Phone', 20, 112);

    doc.setTextColor(30, 41, 59);
    doc.setFont('helvetica', 'bold');
    doc.text(turkishToEnglish(`${ticket.passenger_name} ${ticket.passenger_surname}`), 90, 92);
    doc.text(turkishToEnglish(`${ticket.passenger_email}`), 90, 102);
    doc.text(turkishToEnglish(`${ticket.passenger_phone || 'Not provided'}`), 90, 112);

    doc.setTextColor(30, 41, 59);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('FLIGHT INFORMATION', 20, 122);
    doc.setDrawColor(99, 102, 241);
    doc.line(20, 124, 190, 124);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text('From', 20, 134);
    doc.text('To', 20, 144);
    doc.text('Date', 20, 154);
    doc.text('Departure', 20, 164);
    doc.text('Arrival', 20, 174);
    doc.text('Seat', 20, 184);
    doc.text('Price', 20, 194);

    doc.setTextColor(30, 41, 59);
    doc.setFont('helvetica', 'bold');
    doc.text(turkishToEnglish(`${flight.from_city_name}`), 90, 134);
    doc.text(turkishToEnglish(`${flight.to_city_name}`), 90, 144);
    doc.text(`${formatDate(flight.departure_time)}`, 90, 154);
    doc.text(`${formatTime(flight.departure_time)}`, 90, 164);
    doc.text(`${formatTime(flight.arrival_time)}`, 90, 174);
    doc.text(turkishToEnglish(`${ticket.seat_number || 'Not selected'}`), 90, 184);
    doc.setTextColor(99, 102, 241);
    doc.text(`₺${flight.price}`, 90, 194);

    doc.setFillColor(248, 250, 252);
    doc.rect(0, 270, 210, 30, 'F');
    doc.setTextColor(100, 116, 139);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Have a great flight!', 105, 285, { align: 'center' });
    doc.text('FlyTicket - Your Trusted Travel Partner', 105, 292, { align: 'center' });

    doc.save(`eticket-${ticket.ticket_id}.pdf`);
  };

  return (
    <div style={{ paddingTop: 'var(--spacing-xl)', paddingBottom: 'var(--spacing-2xl)', minHeight: '100vh', background: 'var(--bg-secondary)' }}>
      <div className="container">
        {/* Success Animation */}
        <div style={{ textAlign: 'center', marginBottom: 'var(--spacing-2xl)' }}>
          <div style={{
            width: '100px',
            height: '100px',
            background: 'linear-gradient(135deg, var(--success) 0%, #059669 100%)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto var(--spacing-lg)',
            fontSize: '50px',
            boxShadow: 'var(--shadow-lg)',
            animation: 'scaleIn 0.5s ease-out'
          }}>
            ✓
          </div>
          <h1 style={{ color: 'var(--success)', marginBottom: 'var(--spacing-sm)', fontSize: 'var(--font-size-4xl)' }}>Booking Confirmed!</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-lg)' }}>Your e-ticket has been generated. Save or download it below.</p>
        </div>

        {/* Ticket Card */}
        <div style={{ maxWidth: '700px', margin: '0 auto' }}>
          <div className="card" style={{ border: 'none', boxShadow: 'var(--shadow-xl)', overflow: 'hidden' }}>
            {/* Ticket Header */}
            <div style={{
              background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
              color: 'white',
              padding: 'var(--spacing-xl)',
              marginBottom: 'var(--spacing-xl)'
            }}>
              <p style={{ fontSize: 'var(--font-size-sm)', opacity: 0.9, marginBottom: 'var(--spacing-xs)', textTransform: 'uppercase', fontWeight: '600' }}>Ticket ID</p>
              <p style={{ fontSize: 'var(--font-size-3xl)', fontWeight: '700' }}>#{ticket.ticket_id}</p>
            </div>

            {/* Ticket Details Grid */}
            <div>
              <div style={{ display: 'grid', gap: 'var(--spacing-lg)' }}>
                {/* Passenger Section */}
                <div>
                  <h3 style={{ fontSize: 'var(--font-size-lg)', marginBottom: 'var(--spacing-md)', fontWeight: '700' }}>Passenger Information</h3>
                  <div style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', gap: 'var(--spacing-lg)' }}>
                      <span style={{ color: 'var(--text-tertiary)', fontWeight: '600' }}>Name</span>
                      <span style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{ticket.passenger_name} {ticket.passenger_surname}</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', gap: 'var(--spacing-lg)' }}>
                      <span style={{ color: 'var(--text-tertiary)', fontWeight: '600' }}>Email</span>
                      <span style={{ color: 'var(--text-primary)' }}>{ticket.passenger_email}</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', gap: 'var(--spacing-lg)' }}>
                      <span style={{ color: 'var(--text-tertiary)', fontWeight: '600' }}>Phone</span>
                      <span style={{ color: 'var(--text-primary)' }}>{ticket.passenger_phone || '—'}</span>
                    </div>
                  </div>
                </div>

                {/* Divider */}
                <div style={{ height: '1px', background: 'var(--border)' }}></div>

                {/* Flight Section */}
                <div>
                  <h3 style={{ fontSize: 'var(--font-size-lg)', marginBottom: 'var(--spacing-md)', fontWeight: '700' }}>Flight Details</h3>
                  <div style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-lg)' }}>
                      <div>
                        <p style={{ color: 'var(--text-tertiary)', fontSize: 'var(--font-size-sm)', fontWeight: '600', marginBottom: 'var(--spacing-xs)', textTransform: 'uppercase' }}>From</p>
                        <p style={{ fontWeight: '700', fontSize: 'var(--font-size-lg)', color: 'var(--text-primary)', marginBottom: 'var(--spacing-xs)' }}>{flight.from_city_name}</p>
                        <p style={{ color: 'var(--text-secondary)', fontWeight: '600' }}>{formatTime(flight.departure_time)}</p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ color: 'var(--text-tertiary)', fontSize: 'var(--font-size-sm)', fontWeight: '600', marginBottom: 'var(--spacing-xs)', textTransform: 'uppercase' }}>To</p>
                        <p style={{ fontWeight: '700', fontSize: 'var(--font-size-lg)', color: 'var(--text-primary)', marginBottom: 'var(--spacing-xs)' }}>{flight.to_city_name}</p>
                        <p style={{ color: 'var(--text-secondary)', fontWeight: '600' }}>{formatTime(flight.arrival_time)}</p>
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--spacing-md)' }}>
                      <div>
                        <p style={{ color: 'var(--text-tertiary)', fontSize: 'var(--font-size-xs)', fontWeight: '600', marginBottom: 'var(--spacing-xs)' }}>Date</p>
                        <p style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{formatDate(flight.departure_time)}</p>
                      </div>
                      <div>
                        <p style={{ color: 'var(--text-tertiary)', fontSize: 'var(--font-size-xs)', fontWeight: '600', marginBottom: 'var(--spacing-xs)' }}>Seat</p>
                        <p style={{ fontWeight: '700', color: 'var(--primary)', fontSize: 'var(--font-size-lg)' }}>{ticket.seat_number || '—'}</p>
                      </div>
                      <div>
                        <p style={{ color: 'var(--text-tertiary)', fontSize: 'var(--font-size-xs)', fontWeight: '600', marginBottom: 'var(--spacing-xs)' }}>Price</p>
                        <p style={{ fontWeight: '700', color: 'var(--primary)', fontSize: 'var(--font-size-lg)' }}>₺{flight.price}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-lg)', marginTop: 'var(--spacing-2xl)' }}>
            <button className="btn btn-success btn-block btn-lg" onClick={handleDownload}>
              ⬇️ Download PDF
            </button>
            <button className="btn btn-primary btn-block btn-lg" onClick={() => navigate('/')}>
              → Search More
            </button>
          </div>

          {payment && (
            <div className="card" style={{ marginTop: 'var(--spacing-2xl)', border: '1px solid #a7f3d0', background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)' }}>
              <h3 style={{ marginBottom: 'var(--spacing-sm)', fontSize: 'var(--font-size-lg)', color: 'var(--success)' }}>Payment Approved</h3>
              <div style={{ display: 'grid', gap: 'var(--spacing-sm)', color: 'var(--text-primary)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Status:</span>
                  <strong>{payment.status}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Reference:</span>
                  <strong>{payment.reference}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Amount:</span>
                  <strong>₺{payment.amount}</strong>
                </div>
              </div>
            </div>
          )}

          {/* Additional Info */}
          <div className="card" style={{ marginTop: 'var(--spacing-2xl)', background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)', border: '1px solid #a5d6ff' }}>
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--primary)', lineHeight: '1.8' }}>
              <strong>📧 Confirmation email:</strong> {emailSent
                ? <>A confirmation email with your e-ticket has been sent to <strong>{ticket.passenger_email}</strong>. Please check your inbox and spam folder.</>
                : <>We could not send the email automatically right now. Your booking is confirmed, and you can still download the PDF ticket below.</>
              }
            </p>
          </div>
        </div>
      </div>

      {/* CSS Animation */}
      <style>{`
        @keyframes scaleIn {
          from {
            transform: scale(0);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}

export default Confirmation;