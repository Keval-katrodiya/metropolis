import React from 'react';
import { SelectedSeat } from '../types/venue';
import { getPriceForTier, formatPrice } from '../utils/pricing';

interface SeatDetailsProps {
  seat: SelectedSeat | null;
}

export const SeatDetails: React.FC<SeatDetailsProps> = ({ seat }) => {
  if (!seat) {
    return (
      <div
        style={{
          padding: '20px',
          background: 'rgba(30, 41, 59, 0.6)',
          borderRadius: '16px',
          color: '#9ca3af',
          textAlign: 'center',
          border: '1px solid rgba(59, 130, 246, 0.2)',
          backdropFilter: 'blur(10px)',
        }}
      >
        <p>Hover over a seat to view details</p>
      </div>
    );
  }

  const price = getPriceForTier(seat.priceTier);

  return (
    <div
      style={{
        padding: '24px',
        background: 'rgba(30, 41, 59, 0.6)',
        borderRadius: '16px',
        color: '#f3f4f6',
        border: '1px solid rgba(59, 130, 246, 0.2)',
        backdropFilter: 'blur(10px)',
      }}
      role="region"
      aria-label="Seat details"
    >
      <h3 style={{ 
        marginTop: 0, 
        marginBottom: '20px', 
        fontSize: '20px',
        fontWeight: '600',
        color: '#e2e8f0'
      }}>
        Seat Details
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between',
          padding: '10px 0',
          borderBottom: '1px solid rgba(148, 163, 184, 0.1)'
        }}>
          <span style={{ color: '#94a3b8', fontSize: '14px' }}>Seat ID</span>
          <strong style={{ fontSize: '15px' }}>{seat.id}</strong>
        </div>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between',
          padding: '10px 0',
          borderBottom: '1px solid rgba(148, 163, 184, 0.1)'
        }}>
          <span style={{ color: '#94a3b8', fontSize: '14px' }}>Section</span>
          <strong style={{ fontSize: '15px' }}>{seat.section}</strong>
        </div>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between',
          padding: '10px 0',
          borderBottom: '1px solid rgba(148, 163, 184, 0.1)'
        }}>
          <span style={{ color: '#94a3b8', fontSize: '14px' }}>Row</span>
          <strong style={{ fontSize: '15px' }}>{seat.row}</strong>
        </div>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between',
          padding: '10px 0',
          borderBottom: '1px solid rgba(148, 163, 184, 0.1)'
        }}>
          <span style={{ color: '#94a3b8', fontSize: '14px' }}>Seat</span>
          <strong style={{ fontSize: '15px' }}>{seat.col}</strong>
        </div>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between',
          padding: '10px 0',
          borderBottom: '1px solid rgba(148, 163, 184, 0.1)'
        }}>
          <span style={{ color: '#94a3b8', fontSize: '14px' }}>Price</span>
          <strong style={{ fontSize: '16px', color: '#10b981' }}>{formatPrice(price)}</strong>
        </div>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between',
          padding: '10px 0'
        }}>
          <span style={{ color: '#94a3b8', fontSize: '14px' }}>Status</span>
          <span
            style={{
              color:
                seat.status === 'available'
                  ? '#10b981'
                  : seat.status === 'reserved'
                  ? '#f59e0b'
                  : seat.status === 'sold'
                  ? '#ef4444'
                  : '#8b5cf6',
              textTransform: 'capitalize',
              fontWeight: '600',
              fontSize: '14px',
            }}
          >
            {seat.status}
          </span>
        </div>
      </div>
    </div>
  );
};

