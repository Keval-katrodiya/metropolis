import React, { useRef, useEffect, useState } from 'react';
import { Venue, SelectedSeat } from '../types/venue';
import { Seat } from './Seat';

interface SeatMapProps {
  venue: Venue;
  selectedSeats: SelectedSeat[];
  onSeatClick: (seat: SelectedSeat) => void;
  onSeatFocus: (seat: SelectedSeat | null) => void;
  canSelectMore: boolean;
}

export const SeatMap: React.FC<SeatMapProps> = ({
  venue,
  selectedSeats,
  onSeatClick,
  onSeatFocus,
  canSelectMore,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [viewBox, setViewBox] = useState(`0 0 ${venue.map.width} ${venue.map.height}`);

  useEffect(() => {
    const updateScale = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.clientWidth;
        const containerHeight = containerRef.current.clientHeight;
        const scaleX = containerWidth / venue.map.width;
        const scaleY = containerHeight / venue.map.height;
        const newScale = Math.min(scaleX, scaleY, 1);
        setScale(newScale);
      }
    };

    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, [venue.map.width, venue.map.height]);

  const isSeatSelected = (seatId: string): boolean => {
    return selectedSeats.some((s) => s.id === seatId);
  };

  const handleSeatClick = (
    seat: typeof venue.sections[0]['rows'][0]['seats'][0],
    section: typeof venue.sections[0],
    rowIndex: number
  ) => {
    const selectedSeat: SelectedSeat = {
      ...seat,
      section: section.label,
      row: rowIndex,
    };
    onSeatClick(selectedSeat);
  };

  const handleSeatFocus = (
    seat: typeof venue.sections[0]['rows'][0]['seats'][0],
    section: typeof venue.sections[0],
    rowIndex: number
  ) => {
    const selectedSeat: SelectedSeat = {
      ...seat,
      section: section.label,
      row: rowIndex,
    };
    onSeatFocus(selectedSeat);
  };

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '100%',
        overflow: 'auto',
        background: 'rgba(15, 23, 42, 0.6)',
        borderRadius: '12px',
        border: '1px solid rgba(59, 130, 246, 0.15)',
      }}
    >
      <svg
        ref={svgRef}
        viewBox={viewBox}
        style={{
          width: '100%',
          height: '100%',
          minHeight: '500px',
        }}
        role="img"
        aria-label={`Seating map for ${venue.name}`}
      >
        <defs>
          <pattern
            id="grid"
            width="50"
            height="50"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 50 0 L 0 0 0 50"
              fill="none"
              stroke="#374151"
              strokeWidth="0.5"
              opacity="0.3"
            />
          </pattern>
          <linearGradient id="screenGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(59, 130, 246, 0.3)" stopOpacity="1" />
            <stop offset="50%" stopColor="rgba(59, 130, 246, 0.8)" stopOpacity="1" />
            <stop offset="100%" stopColor="rgba(59, 130, 246, 0.3)" stopOpacity="1" />
          </linearGradient>
        </defs>

        {/* Grid background */}
        <rect
          width={venue.map.width}
          height={venue.map.height}
          fill="url(#grid)"
        />

        {/* Screen indicator */}
        <g transform="translate(100, 30)">
          <rect
            x="0"
            y="0"
            width="700"
            height="5"
            fill="url(#screenGradient)"
            rx="2"
          />
          <text
            x="350"
            y="20"
            fill="#94a3b8"
            fontSize="11"
            textAnchor="middle"
            fontWeight="500"
            letterSpacing="2"
          >
            SCREEN
          </text>
        </g>

        {/* Section labels */}
        {venue.sections.map((section) => {
          const firstSeat = section.rows[0]?.seats[0];
          if (!firstSeat) return null;
          
          return (
            <g key={`section-${section.id}`}>
              {/* Section header */}
              <text
                x={firstSeat.x}
                y={firstSeat.y - 30}
                fill="#9ca3af"
                fontSize="16"
                fontWeight="bold"
              >
                {section.label}
              </text>
              
              {/* Row labels */}
              {section.rows.map((row) => {
                const firstSeatInRow = row.seats[0];
                if (!firstSeatInRow) return null;
                return (
                  <text
                    key={`row-label-${section.id}-${row.index}`}
                    x={firstSeatInRow.x - 30}
                    y={firstSeatInRow.y + 5}
                    fill="#64748b"
                    fontSize="12"
                    fontWeight="600"
                    textAnchor="end"
                  >
                    {row.index}
                  </text>
                );
              })}
            </g>
          );
        })}

        {/* Render all seats */}
        {venue.sections.map((section) =>
          section.rows.map((row) =>
            row.seats.map((seat) => {
              const isSelected = isSeatSelected(seat.id);
              // Disable if: not available OR (reached limit AND not already selected)
              const isDisabled =
                (seat.status !== 'available' && !isSelected) ||
                (!canSelectMore && !isSelected);

              return (
                <Seat
                  key={seat.id}
                  seat={seat}
                  isSelected={isSelected}
                  onClick={() => handleSeatClick(seat, section, row.index)}
                  onFocus={() => handleSeatFocus(seat, section, row.index)}
                  onHover={() => handleSeatFocus(seat, section, row.index)}
                  disabled={isDisabled}
                />
              );
            })
          )
        )}

        {/* Legend */}
        <g transform="translate(920, 80)">
          <rect
            x="0"
            y="0"
            width="160"
            height="160"
            fill="rgba(15, 23, 42, 0.95)"
            stroke="rgba(59, 130, 246, 0.3)"
            strokeWidth="2"
            rx="12"
          />
          <text x="80" y="20" fill="#e2e8f0" fontSize="14" textAnchor="middle" fontWeight="bold">
            Legend
          </text>
          
          {[
            { label: 'Available', color: '#10b981', y: 45 },
            { label: 'Selected', color: '#3b82f6', y: 70 },
            { label: 'Reserved', color: '#f59e0b', y: 95 },
            { label: 'Sold', color: '#ef4444', y: 120 },
            { label: 'Held', color: '#8b5cf6', y: 145 },
          ].map((item) => (
            <g key={item.label}>
              <rect
                x="15"
                y={item.y - 8}
                width="16"
                height="16"
                rx="3"
                fill={item.color}
              />
              <text x="40" y={item.y + 4} fill="#cbd5e1" fontSize="13" fontWeight="500">
                {item.label}
              </text>
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
};

