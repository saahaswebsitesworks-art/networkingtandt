// Seat label shown to customers: passengers + driver for cars, plain count otherwise.
// Fixed by vehicle name so a wrong seat number saved in the rates admin can't show "1 seat" for a sedan.
const SEAT_LABELS = { sedan: '4+1 seats', 'innova crysta': '6+1 seats' };

function baseName(name = '') {
  return String(name)
    .replace(/\s*(?:[—–-]\s*|\()\s*(non[\s-]?ac|ac)\s*\)?\s*$/i, '') // drop "— AC" / "(Non AC)"
    .trim()
    .toLowerCase();
}

export function seatLabel(name = '', seats = 0) {
  const fixed = SEAT_LABELS[baseName(name)];
  if (fixed) return fixed;
  const n = Number(seats) || 0;
  return n > 0 ? `${n} ${n === 1 ? 'seat' : 'seats'}` : '';
}
