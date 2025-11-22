import React from 'react';
import { SelectedSeat } from '../types/venue';
import { getPriceForTier, formatPrice } from '../utils/pricing';

interface SelectionSummaryProps {
  selectedSeats: SelectedSeat[];
  onClearSelection: () => void;
  maxSeats: number;
}

export const SelectionSummary: React.FC<SelectionSummaryProps> = ({
  selectedSeats,
  onClearSelection,
  maxSeats,
}) => {
  const subtotal = selectedSeats.reduce((sum, seat) => {
    return sum + getPriceForTier(seat.priceTier);
  }, 0);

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
      aria-label="Selection summary"
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px',
        }}
      >
        <h3 style={{ 
          margin: 0, 
          fontSize: '20px',
          fontWeight: '600',
          color: '#e2e8f0'
        }}>
          Selected Seats ({selectedSeats.length}/{maxSeats})
        </h3>
        {selectedSeats.length > 0 && (
          <button
            onClick={onClearSelection}
            style={{
              padding: '8px 16px',
              background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600',
              transition: 'all 0.2s',
              boxShadow: '0 2px 8px rgba(239, 68, 68, 0.3)',
            }}
            aria-label="Clear all selections"
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 2px 8px rgba(239, 68, 68, 0.3)';
            }}
          >
            Clear All
          </button>
        )}
      </div>

      {selectedSeats.length === 0 ? (
        <div style={{ 
          textAlign: 'center',
          padding: '40px 20px',
          color: '#94a3b8',
          fontSize: '15px'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>🎫</div>
          <p style={{ margin: 0 }}>
            No seats selected yet.<br/>
            Click on available seats to select.
          </p>
        </div>
      ) : (
        <>
          <div
            style={{
              marginBottom: '20px',
              borderRadius: '8px',
            }}
          >
            <ul
              style={{
                listStyle: 'none',
                padding: 0,
                margin: 0,
              }}
            >
              {selectedSeats.map((seat, index) => (
                <li
                  key={seat.id}
                  style={{
                    padding: '14px 16px',
                    marginBottom: '8px',
                    background: 'rgba(51, 65, 85, 0.5)',
                    borderRadius: '10px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '14px',
                    border: '1px solid rgba(59, 130, 246, 0.2)',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(51, 65, 85, 0.8)';
                    e.currentTarget.style.transform = 'translateX(4px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(51, 65, 85, 0.5)';
                    e.currentTarget.style.transform = 'translateX(0)';
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{
                      background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
                      color: 'white',
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '12px',
                      fontWeight: 'bold',
                    }}>
                      {index + 1}
                    </span>
                    <span style={{ color: '#cbd5e1' }}>
                      {seat.section} • Row {seat.row} • Seat {seat.col}
                    </span>
                  </div>
                  <span style={{ fontWeight: 'bold', color: '#10b981', fontSize: '15px' }}>
                    {formatPrice(getPriceForTier(seat.priceTier))}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div
            style={{
              borderTop: '2px solid rgba(148, 163, 184, 0.2)',
              paddingTop: '20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '22px',
              fontWeight: 'bold',
            }}
          >
            <span style={{ color: '#e2e8f0' }}>Subtotal:</span>
            <span style={{ 
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              fontSize: '26px'
            }}>
              {formatPrice(subtotal)}
            </span>
          </div>

          {selectedSeats.length === maxSeats && (
            <div
              style={{
                marginTop: '16px',
                padding: '12px',
                background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.2) 0%, rgba(251, 146, 60, 0.2) 100%)',
                border: '1px solid rgba(245, 158, 11, 0.4)',
                color: '#fbbf24',
                borderRadius: '10px',
                fontSize: '14px',
                textAlign: 'center',
                fontWeight: '600',
              }}
              role="alert"
            >
              ⚠️ Maximum seat limit reached
            </div>
          )}
        </>
      )}
    </div>
  );
};

