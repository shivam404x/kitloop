import bcrypt from 'bcryptjs';
import { db } from './db/store.js';

export async function seedDatabaseIfEmpty() {
  const existingUsers = await db.users.count();
  if (existingUsers > 0) {
    return { seeded: false };
  }

  const demoPasswordHash = await bcrypt.hash('kitloop123', 10);

  const sellerAarav = await db.users.create({
    id: '670000000000000000000001',
    displayName: 'Aarav Sharma',
    email: 'aarav.seller@campus.edu',
    passwordHash: demoPasswordHash,
    campusId: 'ncu-gurugram',
    role: 'student',
    department: 'B.Tech CSE',
    yearOfStudy: '3rd Year',
    savedListingIds: [],
  });

  const buyerPriya = await db.users.create({
    id: '670000000000000000000002',
    displayName: 'Priya Verma',
    email: 'priya.buyer@campus.edu',
    passwordHash: demoPasswordHash,
    campusId: 'ncu-gurugram',
    role: 'student',
    department: 'B.Tech ECE',
    yearOfStudy: '1st Year',
    savedListingIds: [],
  });

  const seniorRohan = await db.users.create({
    id: '670000000000000000000003',
    displayName: 'Rohan Malhotra',
    email: 'rohan.senior@campus.edu',
    passwordHash: demoPasswordHash,
    campusId: 'ncu-gurugram',
    role: 'student',
    department: 'Mechanical Engg.',
    yearOfStudy: '4th Year',
    savedListingIds: [],
  });

  const moderator = await db.users.create({
    id: '670000000000000000000004',
    displayName: 'KitLoop Campus Mod',
    email: 'mod@kitloop.campus',
    passwordHash: demoPasswordHash,
    campusId: 'ncu-gurugram',
    role: 'moderator',
    department: 'Student Volunteer',
    yearOfStudy: 'Pilot Admin',
    savedListingIds: [],
  });

  const demoListings = [
    {
      id: '671000000000000000000001',
      sellerId: sellerAarav.id,
      campusId: 'ncu-gurugram',
      title: 'Engineering Mathematics Vol. 1 & 2 (B.S. Grewal)',
      category: 'textbooks',
      condition: 'good',
      conditionNotes: 'Clean binding, light pencil highlights on 3 chapters only.',
      price: 280,
      isFree: false,
      description:
        'Used for Sem 1 and Sem 2. Covers differential equations, Laplace transforms, and matrices. Much cheaper than buying new at the bookshop.',
      imageUrls: ['/demo-images/textbook-math.svg'],
      handoverPoint: 'Central Library Entrance',
      status: 'available',
      isDemo: true,
    },
    {
      id: '671000000000000000000002',
      sellerId: sellerAarav.id,
      campusId: 'ncu-gurugram',
      title: 'Casio fx-991ES Plus Scientific Calculator (2nd Edition)',
      category: 'calculators',
      condition: 'like_new',
      conditionNotes: 'Slide cover included, solar + battery both working.',
      price: 650,
      isFree: false,
      description:
        'Allowed in end-sem exams. Used for two semesters with zero scratches on display. Can test matrix/integration modes during campus handover.',
      imageUrls: ['/demo-images/calculator-casio.svg'],
      handoverPoint: 'Main Cafeteria Courtyard',
      status: 'available',
      isDemo: true,
    },
    {
      id: '671000000000000000000003',
      sellerId: seniorRohan.id,
      campusId: 'ncu-gurugram',
      title: 'White Cotton Lab Coat (Size M) + Safety Goggles',
      category: 'lab_kits',
      condition: 'good',
      conditionNotes: 'Freshly washed, no chemical stains; button intact.',
      price: 0,
      isFree: true,
      description:
        'Graduating this semester and passing on my chemistry & workshop lab coat along with clear protective goggles to a first-year student.',
      imageUrls: ['/demo-images/lab-kit.svg'],
      handoverPoint: 'Block A Reception Lobby',
      status: 'available',
      isDemo: true,
    },
    {
      id: '671000000000000000000004',
      sellerId: seniorRohan.id,
      campusId: 'ncu-gurugram',
      title: 'Engineering Drawing Mini-Drafter & Compass Set',
      category: 'drawing_tools',
      condition: 'good',
      conditionNotes: 'Comes with zippered pouch, set squares, and sheet tube.',
      price: 350,
      isFree: false,
      description:
        'Complete first-year Engineering Graphics kit: Omega mini-drafter, precision compass, French curves, and waterproof drawing sheet holder.',
      imageUrls: ['/demo-images/drawing-kit.svg'],
      handoverPoint: 'Central Library Entrance',
      status: 'available',
      isDemo: true,
    },
    {
      id: '671000000000000000000005',
      sellerId: seniorRohan.id,
      campusId: 'ncu-gurugram',
      title: 'Single-Speed Campus Commuter Cycle + U-Lock',
      category: 'cycles',
      condition: 'fair',
      conditionNotes: 'Brakes serviced last month; minor paint scuff on mudguard.',
      price: 2200,
      isFree: false,
      description:
        'Reliable campus bicycle for quick rides between hostel block and academic wing. Includes heavy-duty U-lock and bell.',
      imageUrls: ['/demo-images/campus-cycle.svg'],
      handoverPoint: 'Sports Complex Gate',
      status: 'available',
      isDemo: true,
    },
    {
      id: '671000000000000000000006',
      sellerId: sellerAarav.id,
      campusId: 'ncu-gurugram',
      title: 'LED Study Desk Lamp + 1.2L Electric Kettle',
      category: 'hostel_essentials',
      condition: 'like_new',
      conditionNotes: '3 brightness levels on lamp; kettle auto shut-off works properly.',
      price: 550,
      isFree: false,
      description:
        'Hostel room combo — warm/cool dimmable USB desk lamp plus stainless steel kettle for late-night exam prep.',
      imageUrls: ['/demo-images/hostel-lamp.svg'],
      handoverPoint: 'Main Cafeteria Courtyard',
      status: 'reserved',
      isDemo: true,
    },
    {
      id: '671000000000000000000007',
      sellerId: buyerPriya.id,
      campusId: 'amity-gurugram',
      title: 'Introduction to Algorithms (CLRS 3rd Ed.) Reference Copy',
      category: 'textbooks',
      condition: 'good',
      conditionNotes: 'Paperback international edition, crisp pages.',
      price: 450,
      isFree: false,
      description:
        'Great for DSA and interview prep. No torn pages. Happy to meet near the library steps for inspection.',
      imageUrls: ['/demo-images/textbook-dsa.svg'],
      handoverPoint: 'Central Library Steps',
      status: 'available',
      isDemo: true,
    },
  ];

  const createdListings = [];
  for (const item of demoListings) {
    createdListings.push(await db.listings.create(item));
  }

  // Seed one sample interest request and saved item for Priya so dashboard isn't blank
  await db.users.updateById(buyerPriya.id, {
    savedListingIds: [createdListings[1].id, createdListings[2].id],
  });

  await db.requests.create({
    listingId: createdListings[5].id,
    buyerId: buyerPriya.id,
    sellerId: sellerAarav.id,
    message: 'Hi Aarav! Is the desk lamp + kettle combo still available? I can inspect it after 4 PM today.',
    preferredHandover: 'Main Cafeteria Courtyard at 4:15 PM',
    sellerReply: 'Yes! Reserved for you — see you near Main Cafeteria Courtyard at 4:15 PM.',
    requestStatus: 'accepted',
  });

  await db.requests.create({
    listingId: createdListings[0].id,
    buyerId: buyerPriya.id,
    sellerId: sellerAarav.id,
    message: 'Hi! Would love to pick up the B.S. Grewal Maths book before Monday class.',
    preferredHandover: 'Central Library Entrance at 1:00 PM',
    requestStatus: 'pending',
  });

  await db.reports.create({
    listingId: createdListings[4].id,
    reporterId: buyerPriya.id,
    reporterEmail: buyerPriya.email,
    reason: 'Sample moderation check (Demo)',
    details: 'Demo report entry to illustrate the P1 report review workflow for campus moderators.',
    reviewStatus: 'reviewed',
    moderatorNote: 'Verified as a genuine demo cycle listing with public handover point.',
  });

  return { seeded: true, listingsCount: createdListings.length, moderatorId: moderator.id };
}
