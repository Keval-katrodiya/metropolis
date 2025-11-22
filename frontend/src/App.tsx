import React, { useState, useEffect } from 'react';
import { useVenue } from './hooks/useVenue';
import { useSelectedSeats } from './hooks/useSelectedSeats';
import { SeatMap } from './components/SeatMap';
import { SeatDetails } from './components/SeatDetails';
import { SelectionSummary } from './components/SelectionSummary';
import { SelectedSeat } from './types/venue';
import './App.css';

function App() {
  const { venue, loading, error } = useVenue();
  const {
    selectedSeats,
    toggleSeat,
    clearSelection,
    isSeatSelected,
    canSelectMore,
    maxSeats,
  } = useSelectedSeats();
  const [focusedSeat, setFocusedSeat] = useState<SelectedSeat | null>(null);

  // Log helpful information on mount
  useEffect(() => {
    console.log('%c🎭 Interactive Seating Map Loaded', 'color: #3b82f6; font-size: 16px; font-weight: bold');
    console.log('%cFeatures:', 'color: #10b981; font-weight: bold');
    console.log('  ✓ Click or use keyboard to select seats');
    console.log('  ✓ Select up to 8 seats (LIMIT ENFORCED)');
    console.log('  ✓ Hover over seats to see details');
    console.log('  ✓ Selection persists in localStorage');
    console.log('  ✓ Optimized for 15,000+ seats');
    console.log('%cPerformance Testing:', 'color: #f59e0b; font-weight: bold');
    console.log('  Add ?large to URL to load 15,000 seat venue');
    console.log('  Or run: cd frontend && pnpm generate:large-venue');
    console.log('%cTesting:', 'color: #ef4444; font-weight: bold');
    console.log('  To reset: localStorage.clear() and refresh');
  }, []);


  const handleSeatClick = (seat: SelectedSeat) => {
    const isSelected = isSeatSelected(seat.id);
    
    // Can't select unavailable seats unless already selected
    if (seat.status !== 'available' && !isSelected) {
      return;
    }

    // Can't select more if at limit (unless deselecting)
    if (!isSelected && !canSelectMore) {
      alert(`You can only select up to ${maxSeats} seats. Please deselect a seat first.`);
      return;
    }

    const success = toggleSeat(seat);
    if (success) {
      setFocusedSeat(seat);
    }
  };

  const handleSeatFocus = (seat: SelectedSeat | null) => {
    setFocusedSeat(seat);
  };

  if (loading) {
    return (
      <div className="app-container">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading venue data...</p>
        </div>
      </div>
    );
  }

  if (error || !venue) {
    return (
      <div className="app-container">
        <div className="error">
          <h2>Error Loading Venue</h2>
          <p>{error || 'Failed to load venue data'}</p>
        </div>
      </div>
    );
  }

  const totalSeats = venue.sections.reduce((sum, section) =>
    sum + section.rows.reduce((rsum, row) => rsum + row.seats.length, 0), 0
  );

  return (
    <div className="app-container">
      <header className="header">
        <h1>{venue.name}</h1>
        <p>Select up to {maxSeats} seats for your event</p>
        <p style={{ fontSize: '14px', color: '#6b7280' }}>
          Total venue capacity: {totalSeats.toLocaleString()} seats
        </p>
      </header>

      <main className="main-content">
        <div className="map-section">
          <SeatMap
            venue={venue}
            selectedSeats={selectedSeats}
            onSeatClick={handleSeatClick}
            onSeatFocus={handleSeatFocus}
            canSelectMore={canSelectMore}
          />
        </div>

        <aside className="sidebar">
          <SeatDetails seat={focusedSeat} />
          <SelectionSummary
            selectedSeats={selectedSeats}
            onClearSelection={clearSelection}
            maxSeats={maxSeats}
          />
        </aside>
      </main>

      <footer className="footer">
        <p>
          Use mouse click or keyboard (Tab + Enter/Space) to select seats.
        </p>
        <p style={{ fontSize: '12px', marginTop: '8px', color: '#6b7280' }}>
          For performance testing with 15,000 seats, add ?large to URL or generate with: pnpm generate:large-venue
        </p>
      </footer>
    </div>
  );
}

export default App;

