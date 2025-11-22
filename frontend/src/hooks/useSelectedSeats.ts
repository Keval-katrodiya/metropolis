import { useState, useEffect } from 'react';
import { SelectedSeat } from '../types/venue';

const STORAGE_KEY = 'seating-selection';
const MAX_SEATS = 8;

export const useSelectedSeats = () => {
  const [selectedSeats, setSelectedSeats] = useState<SelectedSeat[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedSeats));
    } catch (error) {
      console.error('Failed to save selection to localStorage:', error);
    }
  }, [selectedSeats]);

  const toggleSeat = (seat: SelectedSeat): boolean => {
    const isSelected = selectedSeats.some((s) => s.id === seat.id);

    if (isSelected) {
      setSelectedSeats((prev) => prev.filter((s) => s.id !== seat.id));
      return true;
    }

    if (selectedSeats.length >= MAX_SEATS) {
      return false;
    }

    setSelectedSeats((prev) => [...prev, seat]);
    return true;
  };

  const clearSelection = () => {
    setSelectedSeats([]);
  };

  const isSeatSelected = (seatId: string): boolean => {
    return selectedSeats.some((s) => s.id === seatId);
  };

  return {
    selectedSeats,
    toggleSeat,
    clearSelection,
    isSeatSelected,
    canSelectMore: selectedSeats.length < MAX_SEATS,
    maxSeats: MAX_SEATS,
  };
};

