export const CAMPUSES = [
  {
    id: 'ncu-gurugram',
    name: 'The NorthCap University, Gurugram',
    shortName: 'NCU Gurugram',
    city: 'Gurugram',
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
    city: 'Gurugram',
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
    city: 'Gurugram',
    isPilot: false,
    handoverSpots: [
      'Academic Block B Lobby',
      'Campus Cafe Deck',
      'Main Library Desk',
    ],
  },
  {
    id: 'krmu-gurugram',
    name: 'K.R. Mangalam University, Gurugram',
    shortName: 'KRMU Gurugram',
    city: 'Gurugram',
    isPilot: false,
    handoverSpots: [
      'Atrium Seating Area',
      'Library Entrance',
      'Main Gate Plaza',
    ],
  },
];

export const CATEGORIES = [
  { id: 'textbooks', label: 'Textbooks & Notes', icon: 'BookOpen' },
  { id: 'calculators', label: 'Calculators', icon: 'Calculator' },
  { id: 'lab_kits', label: 'Lab Coats & Kits', icon: 'FlaskConical' },
  { id: 'drawing_tools', label: 'Drawing Tools', icon: 'Compass' },
  { id: 'cycles', label: 'Cycles & Commute', icon: 'Bike' },
  { id: 'hostel_essentials', label: 'Hostel Essentials', icon: 'LampDesk' },
  { id: 'other', label: 'Other Course Gear', icon: 'Package' },
];

export const CONDITIONS = [
  {
    id: 'like_new',
    label: 'Like New',
    description: 'Barely used, no missing parts or heavy markings.',
  },
  {
    id: 'good',
    label: 'Good',
    description: 'Light signs of semester use, completely functional.',
  },
  {
    id: 'fair',
    label: 'Fair',
    description: 'Visible wear or notes inside, works as intended.',
  },
  {
    id: 'heavily_used',
    label: 'Heavily Used',
    description: 'Well-worn; priced low or offered free for reuse.',
  },
];

export const LISTING_STATUSES = ['available', 'reserved', 'sold', 'given_away'];
export const REQUEST_STATUSES = ['pending', 'accepted', 'declined'];
export const REPORT_STATUSES = ['open', 'reviewed', 'resolved'];
export const USER_ROLES = ['student', 'moderator'];
