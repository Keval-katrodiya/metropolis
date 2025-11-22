import React, { memo } from 'react';
import { Seat as SeatType, SeatStatus } from '../types/venue';

interface SeatProps {
  seat: SeatType;
  isSelected: boolean;
  onClick: () => void;
  onFocus: () => void;
  onHover: () => void;
  disabled: boolean;
}

// Memoize seat component for performance with large venues (15k+ seats)
// Only re-render if seat state actually changes, not on every parent render
const areSeatPropsEqual = (prev: SeatProps, next: SeatProps) => {
  return (
    prev.seat.id === next.seat.id &&
    prev.isSelected === next.isSelected &&
    prev.disabled === next.disabled &&
    prev.seat.status === next.seat.status
    // Note: We don't compare callbacks (onClick, onFocus, onHover) 
    // because they're recreated on every render but have the same logic
  );
};

const getSeatColor = (status: SeatStatus, isSelected: boolean): string => {
  if (isSelected) return '#3b82f6'; // Blue for selected
  switch (status) {
    case 'available':
      return '#10b981'; // Green
    case 'reserved':
      return '#f59e0b'; // Orange
    case 'sold':
      return '#ef4444'; // Red
    case 'held':
      return '#8b5cf6'; // Purple
    default:
      return '#6b7280'; // Gray
  }
};

const SeatComponent: React.FC<SeatProps> = ({
  seat,
  isSelected,
  onClick,
  onFocus,
  onHover,
  disabled,
}) => {
  const canInteract = (seat.status === 'available' || isSelected) && !disabled;
  const color = getSeatColor(seat.status, isSelected);

  const handleMouseEnter = () => {
    onHover();
  };

  const handleClick = () => {
    if (canInteract) {
      onClick();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.key === 'Enter' || e.key === ' ') && canInteract) {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <g>
      {/* Seat background */}
      <rect
        x={seat.x - 12}
        y={seat.y - 12}
        width={24}
        height={24}
        rx={3}
        fill={color}
        stroke={isSelected ? '#ffffff' : 'rgba(255,255,255,0.1)'}
        strokeWidth={isSelected ? 2 : 1}
        style={{
          cursor: canInteract ? 'pointer' : 'not-allowed',
          opacity: disabled && !isSelected ? 0.4 : 1,
          transition: 'all 0.15s ease',
          filter: isSelected ? 'drop-shadow(0 0 8px rgba(59, 130, 246, 0.6))' : 'none',
        }}
        onClick={handleClick}
        onMouseEnter={handleMouseEnter}
        onFocus={onFocus}
        onKeyDown={handleKeyDown}
        tabIndex={canInteract ? 0 : -1}
        role="button"
        aria-label={`Seat ${seat.id}, ${seat.status}, price tier ${seat.priceTier}${
          isSelected ? ', selected' : ''
        }${disabled && !isSelected ? ', disabled' : ''}`}
        aria-disabled={disabled}
        className="seat"
      />
      {isSelected && (
        <text
          x={seat.x}
          y={seat.y + 1}
          textAnchor="middle"
          dominantBaseline="central"
          fill="white"
          fontSize="14"
          fontWeight="bold"
          pointerEvents="none"
        >
          ✓
        </text>
      )}
    </g>
  );
};

export const Seat = memo(SeatComponent, areSeatPropsEqual);

