export const CAMPUSES = [
  {
    id: 'ncu-gurugram',
    name: 'The NorthCap University, Gurugram',
    shortName: 'NCU Gurugram',
    isPilot: true,
    handoverSpots: [
      'Central Library Entrance',
      'Main Cafeteria Courtyard',
      'Block A Reception Lobby',
      'Sports Complex Gate',
    ],
  },
  {
    id: 'amity-gurugram',
    name: 'Amity University, Gurugram',
    shortName: 'Amity Gurugram',
    isPilot: true,
    handoverSpots: [
      'Central Library Steps',
      'H-Block Student Plaza',
      'Main Gate Security Desk',
      'Hostel Common Courtyard',
    ],
  },
  {
    id: 'gdg-gurugram',
    name: 'GD Goenka University, Gurugram',
    shortName: 'GD Goenka Gurugram',
    isPilot: false,
    handoverSpots: ['Academic Block B Lobby', 'Campus Cafe Deck', 'Main Library Desk'],
  },
  {
    id: 'krmu-gurugram',
    name: 'K.R. Mangalam University, Gurugram',
    shortName: 'KRMU Gurugram',
    isPilot: false,
    handoverSpots: ['Atrium Seating Area', 'Library Entrance', 'Main Gate Plaza'],
  },
];

export const CATEGORIES = [
  { id: 'textbooks', label: 'Textbooks & Notes', short: 'Textbooks' },
  { id: 'calculators', label: 'Calculators', short: 'Calculators' },
  { id: 'lab_kits', label: 'Lab Coats & Kits', short: 'Lab Kits' },
  { id: 'drawing_tools', label: 'Drawing Tools', short: 'Drawing' },
  { id: 'cycles', label: 'Cycles & Commute', short: 'Cycles' },
  { id: 'hostel_essentials', label: 'Hostel Essentials', short: 'Hostel' },
  { id: 'other', label: 'Other Course Gear', short: 'Other' },
];

export const CONDITIONS = [
  { id: 'like_new', label: 'Like New', hint: 'Barely used, no missing parts.' },
  { id: 'good', label: 'Good', hint: 'Light semester use, works fully.' },
  { id: 'fair', label: 'Fair', hint: 'Visible wear or notes, functional.' },
  { id: 'heavily_used', label: 'Heavily Used', hint: 'Well-worn, low cost or free.' },
];

export const STATUS_META = {
  available: {
    label: 'Available',
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
  },
  reserved: {
    label: 'Reserved',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  sold: {
    label: 'Sold',
    badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
  },
  given_away: {
    label: 'Given Away',
    badgeClass: 'bg-navy-50 text-navy-700 border-navy-200',
  },
};

export function getCampusName(campusId, short = true) {
  const found = CAMPUSES.find((c) => c.id === campusId);
  if (!found) return 'Gurugram Campus';
  return short ? found.shortName : found.name;
}

export function getCategoryLabel(categoryId) {
  return CATEGORIES.find((c) => c.id === categoryId)?.label || 'Course Gear';
}

export function getConditionLabel(conditionId) {
  return CONDITIONS.find((c) => c.id === conditionId)?.label || 'Good';
}

export function formatPrice(listing) {
  if (!listing) return '';
  if (listing.isFree || Number(listing.price) === 0) return 'FREE';
  return `₹${Number(listing.price).toLocaleString('en-IN')}`;
}
