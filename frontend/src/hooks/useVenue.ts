import { useState, useEffect } from 'react';
import { Venue } from '../types/venue';

export const useVenue = () => {
  const [venue, setVenue] = useState<Venue | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadVenue = async () => {
      try {
        // Try loading large venue first (for performance testing), fallback to regular
        const venueFile = new URLSearchParams(window.location.search).get('large') 
          ? '/venue-large.json' 
          : '/venue.json';
        
        const response = await fetch(venueFile);
        if (!response.ok) {
          throw new Error('Failed to load venue data');
        }
        const data = await response.json();
        
        console.log(`Loaded venue with ${
          data.sections.reduce((sum: number, s: any) => 
            sum + s.rows.reduce((rsum: number, r: any) => rsum + r.seats.length, 0), 0
          )
        } seats`);
        
        setVenue(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    loadVenue();
  }, []);

  return { venue, loading, error };
};
