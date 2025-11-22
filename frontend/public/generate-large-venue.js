// Run with: node frontend/public/generate-large-venue.js > frontend/public/venue-large.json
// This generates a venue with ~15,000 seats for performance testing

const sections = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
const rowsPerSection = 50;
const seatsPerRow = 30;
const statuses = ['available', 'available', 'available', 'available', 'reserved', 'sold', 'held'];

const venue = {
  venueId: 'arena-large',
  name: 'Metropolis Arena - Large (15,000 seats)',
  map: { width: 2400, height: 2000 },
  sections: []
};

let seatCount = 0;

sections.forEach((sectionId, sectionIndex) => {
  const section = {
    id: sectionId,
    label: `Section ${sectionId}`,
    transform: { x: 0, y: 0, scale: 1 },
    rows: []
  };

  const baseX = (sectionIndex % 5) * 450 + 50;
  const baseY = Math.floor(sectionIndex / 5) * 950 + 50;

  for (let rowIdx = 1; rowIdx <= rowsPerSection; rowIdx++) {
    const row = {
      index: rowIdx,
      seats: []
    };

    for (let seatIdx = 1; seatIdx <= seatsPerRow; seatIdx++) {
      const seat = {
        id: `${sectionId}-${rowIdx}-${String(seatIdx).padStart(2, '0')}`,
        col: seatIdx,
        x: baseX + (seatIdx - 1) * 14,
        y: baseY + (rowIdx - 1) * 18,
        priceTier: Math.floor(rowIdx / 17) + 1, // 1-3 based on row
        status: statuses[Math.floor(Math.random() * statuses.length)]
      };
      row.seats.push(seat);
      seatCount++;
    }

    section.rows.push(row);
  }

  venue.sections.push(section);
});

console.log(JSON.stringify(venue, null, 2));
console.error(`Generated ${seatCount} seats`);

