import type {
  SiteSettings,
  Room,
  MenuItem,
  EventPackage,
  GalleryItem,
  Testimonial,
  KnowledgeEntry,
  Booking,
  HotelMessage,
} from '../types';

export const DEFAULT_SETTINGS: SiteSettings = {
  hotelName: 'Jambula Country Hotel',
  tagline: 'Reconnect. Refresh. Relax',
  heroTitle: 'Welcome to Jambula Country Hotel',
  heroSubtitle:
    'A serene sanctuary of warm Ugandan hospitality, lush gardens, and crystal-blue poolside living in the heart of Jinja.',
  aboutHeading: 'Where Nature Meets Timeless Hospitality',
  aboutBody:
    'Nestled amidst verdant gardens and rolling green horizons in Jinja, Uganda, Jambula Country Hotel offers a peaceful retreat designed for travelers, families, and corporate guests to truly reconnect, refresh, and relax.',
  aboutBodySecondary:
    'Whether you are waking up to birdsong near the Source of the Nile, enjoying an afternoon swim in our sunlit pool, savouring freshly prepared Ugandan cuisine, or celebrating a milestone beneath the stars, every stay is crafted with genuine care.',
  // Exact telephone numbers extracted from Jambula Country Hotel's official banner (hero-1.webp)
  phonePrimary: '0754 383 359',
  phoneSecondary: '0772 221 673',
  whatsappNumber: '256754383359',
  email: 'info@jambulacountryhotel.com',
  address: 'Jinja, Uganda',
  mapsEmbedUrl: 'https://www.google.com/maps?q=Jinja,+Uganda&output=embed',
  directionsUrl: 'https://www.google.com/maps/search/?api=1&query=Jambula+Country+Hotel+Jinja+Uganda',
  checkInTime: '2:00 PM',
  checkOutTime: '11:00 AM',
  mtnMerchantCode: '482910',
  airtelMerchantCode: '619342',
  usdRate: 3700,
  heroSlides: [
    '/images/new/u34.webp',
    '/images/hero-2.webp',
    '/images/new/u41.webp',
    '/images/new/u42.webp',
    '/images/new/u31.webp',
  ],
  featuredBannerImage: '/images/hero-1.webp',
  socialFacebook: 'https://facebook.com',
  socialInstagram: 'https://instagram.com',
  socialTiktok: 'https://www.tiktok.com/discover/jambula-country-hotel',
};

export const DEFAULT_ROOMS: Room[] = [
  {
    id: 'room-standard',
    name: 'Standard Room',
    category: 'Standard',
    priceUgx: 180000,
    maxGuests: 2,
    bedType: 'Double Bed',
    sizeSqm: 26,
    available: true,
    featured: true,
    description:
      'Clean, comfortable Ugandan hotel room with crisp white linens, warm wooden finishes, mosquito net, hot shower, and calming garden views.',
    amenities: ['Free Wi-Fi', 'Breakfast Included', 'Hot Shower', 'Smart TV', 'Mosquito Net', 'Garden View'],
    images: [
      'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1000&q=80',
      '/images/hero-2.webp',
    ],
  },
  {
    id: 'room-deluxe',
    name: 'Deluxe Poolside Room',
    category: 'Deluxe',
    priceUgx: 260000,
    maxGuests: 2,
    bedType: 'King Bed',
    sizeSqm: 34,
    available: true,
    featured: true,
    description:
      'Spacious poolside room with warm East African hospitality styling, air conditioning, tiled floors, work desk, and views toward the swimming pool.',
    amenities: ['Pool View', 'Air Conditioning', 'Free Wi-Fi', 'Breakfast Included', 'Work Desk', 'Hot Shower'],
    images: [
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80',
      '/images/hero-3.webp',
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80',
    ],
  },
  {
    id: 'room-executive',
    name: 'Executive Suite',
    category: 'Suite',
    priceUgx: 380000,
    maxGuests: 3,
    bedType: 'King Bed + Seating Area',
    sizeSqm: 46,
    available: true,
    featured: true,
    description:
      'Refined hotel suite tailored for corporate travelers and couples, featuring a comfortable lounge corner, mini fridge, AC, and generous wardrobe space.',
    amenities: ['Air Conditioning', 'Seating Area', 'Work Desk', 'Mini Fridge', 'Breakfast Included', 'Free Wi-Fi'],
    images: [
      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80',
      '/images/hero-2.webp',
    ],
  },
  {
    id: 'room-family',
    name: 'Family Deluxe Room',
    category: 'Family',
    priceUgx: 450000,
    maxGuests: 4,
    bedType: 'Two Double Beds',
    sizeSqm: 54,
    available: true,
    featured: true,
    description:
      'Generous twin-double hotel room designed for families and small groups visiting Jinja, with full en-suite bath, pool access, and ample storage.',
    amenities: ['Two Double Beds', 'Pool Access', 'Free Wi-Fi', 'Breakfast Included', 'Hot Shower', 'Ample Parking'],
    images: [
      'https://images.unsplash.com/photo-1662990782404-a5d704ea323a?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1000&q=80',
      '/images/hero-2.webp',
    ],
  },
];

// Real hotel dishes styled after Speke Apartments Wampewo (La Cabana Restaurant) & premier Ugandan hotels
export const DEFAULT_MENU: MenuItem[] = [
  {
    id: 'menu-1',
    name: 'House Breakfast Club',
    category: 'Breakfast',
    priceUgx: 38000,
    description: 'Farm-fresh eggs to order, grilled sausages, crispy toast, baked beans, sautéed mushrooms, tropical fruit, and fresh Ugandan coffee or tea.',
    image: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=900&q=80',
    featured: true,
  },
  {
    id: 'menu-2',
    name: 'Spanish Omelette & Pastries',
    category: 'Breakfast',
    priceUgx: 28000,
    description: 'Fluffy omelette folded with potatoes, onions, sweet peppers, and herbs, served alongside warm breakfast pastries and spiced tea.',
    image: 'https://images.unsplash.com/photo-1510693206972-df098062cb71?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'menu-3',
    name: 'Brazilian Churrasco Grill Platter',
    category: 'Grill',
    priceUgx: 58000,
    description: 'Flame-roasted prime beef, spiced chicken, and savory skewers carved hot off the charcoal grill, served with garden salad and chips.',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80',
    featured: true,
  },
  {
    id: 'menu-4',
    name: 'Choice-Meat Fried Rice & Noodles',
    category: 'Main Dishes',
    priceUgx: 38000,
    description: 'Wok-tossed fragrant fried rice and noodles with your choice of tender chicken, beef, or vegetables in savory house sauce.',
    image: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=900&q=80',
    featured: true,
  },
  {
    id: 'menu-5',
    name: 'Tandoori Chicken & Butter Naan',
    category: 'Main Dishes',
    priceUgx: 45000,
    description: 'Aromatic yogurt-marinated chicken roasted until smoky and tender, paired with warm butter or garlic naan and rich dipping sauce.',
    image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'menu-6',
    name: 'Fresh Lake Victoria Whole Tilapia',
    category: 'Main Dishes',
    priceUgx: 50000,
    description: 'Lake-fresh whole Nile tilapia grilled or pan-seared with lemon-butter, tartar sauce, crispy chips or posho, and fresh kachumbari.',
    image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=900&q=80',
    featured: true,
  },
  {
    id: 'menu-7',
    name: 'Classic Charcoal Chicken & Chips',
    category: 'Grill',
    priceUgx: 42000,
    description: 'Marinated herb-roasted chicken served with golden fries, fresh Greek or Caesar garden salad, and house pepper sauce.',
    image: 'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'menu-8',
    name: 'Tropical Fruit Smoothies & Shakes',
    category: 'Drinks',
    priceUgx: 16000,
    description: 'Chilled blended Ugandan passion fruit, ripe mango, and pineapple smoothies or creamy vanilla & chocolate milkshakes.',
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=80',
  },
];

export const DEFAULT_EVENTS: EventPackage[] = [
  {
    id: 'evt-wedding',
    title: 'Poolside Garden Weddings',
    type: 'Wedding',
    capacity: 'Up to 300 Guests',
    priceLabel: 'Custom Packages',
    description:
      'Exchange vows on manicured green lawns and celebrate under the stars beside our illuminated swimming pool.',
    features: ['Dedicated Lawn & Pool Deck', 'Bridal Suite Preparation Room', 'Catering & Refreshments Service', 'Evening Lighting & Power Backup'],
    image: '/images/hero-4.webp',
  },
  {
    id: 'evt-conference',
    title: 'Corporate Conferences & Workshops',
    type: 'Conference',
    capacity: '20 – 150 Delegates',
    priceLabel: 'From UGX 85,000 / Delegate',
    description:
      'Productive retreats away from city noise with serene surroundings, reliable Wi-Fi, and full hospitality service.',
    features: ['Projector & PA System', 'High-Speed Wi-Fi', 'Morning & Afternoon Tea Breaks', 'Buffet Lunch & Mineral Water'],
    image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'evt-celebration',
    title: 'Family Days, Birthdays & Celebrations',
    type: 'Celebration',
    capacity: '15 – 120 Guests',
    priceLabel: 'Custom Menus',
    description:
      'Joyful family swimming days, birthday parties, graduations, and lively poolside evening gatherings.',
    features: ['Private Garden & Poolside Setup', 'Kids Pool Access', 'Catering & Refreshments', 'Flexible Event Timings'],
    image: '/images/new/u28.webp',
  },
];

export const DEFAULT_GALLERY: GalleryItem[] = [
  { id: 'gal-1', title: 'Jambula Entrance at Dusk', category: 'Grounds', image: '/images/new/u34.webp' },
  { id: 'gal-2', title: 'Main Pool & Kids Pool Aerial View', category: 'Grounds', image: '/images/hero-2.webp' },
  { id: 'gal-3', title: 'Tropical Palm-Lined Poolside', category: 'Grounds', image: '/images/new/u41.webp' },
  { id: 'gal-4', title: 'Lush Green Country Gardens', category: 'Grounds', image: '/images/new/u42.webp' },
  { id: 'gal-5', title: 'Sunset Reflections Over the Pool', category: 'Grounds', image: '/images/new/u31.webp' },
  { id: 'gal-6', title: 'Clear Blue Pool & Lawn View', category: 'Grounds', image: '/images/new/u29.webp' },
  { id: 'gal-7', title: 'Poolside Loungers & Trees', category: 'Grounds', image: '/images/new/u37.webp' },
  { id: 'gal-8', title: 'Tropical Flowers & Banana Palms', category: 'Grounds', image: '/images/new/u32.webp' },
  { id: 'gal-9', title: 'Quiet Shaded Garden Lawn', category: 'Grounds', image: '/images/new/u30.webp' },
  { id: 'gal-10', title: 'Elevated Poolside Terrace View', category: 'Grounds', image: '/images/new/u36.webp' },
  { id: 'gal-11', title: 'Family Fun in the Swimming Pools', category: 'Events', image: '/images/new/u28.webp' },
  { id: 'gal-12', title: 'Poolside Evening Gathering', category: 'Events', image: '/images/hero-4.webp' },
  { id: 'gal-13', title: 'Spacious Outdoor Event Grounds', category: 'Events', image: '/images/new/u39.webp' },
  { id: 'gal-14', title: 'Jambula Official Services Banner', category: 'Grounds', image: '/images/hero-1.webp' },
  { id: 'gal-15', title: 'Deluxe Poolside Room Preview', category: 'Rooms', image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80' },
  { id: 'gal-16', title: 'Brazilian Churrasco Grill Platter', category: 'Dining', image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80' },
  { id: 'gal-17', title: 'Roasted Chicken & Chips Platter', category: 'Dining', image: 'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&w=900&q=80' },
];

export const DEFAULT_TESTIMONIALS: Testimonial[] = [
  {
    id: 'rev-1',
    guestName: 'Grace Namukasa',
    origin: 'Kampala, Uganda',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=300&h=300&q=80',
    comment:
      'Such a peaceful hidden gem in Jinja! The swimming pool is spotless, the gardens are lush, and the staff made our family afternoon feel completely at home.',
    approved: true,
    createdAt: '2026-10-12',
  },
  {
    id: 'rev-2',
    guestName: 'David Okello',
    origin: 'Entebbe, Uganda',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1506277886164-e25aa3f4ef7f?auto=format&fit=crop&w=300&h=300&q=80',
    comment:
      'We hosted our team retreat here and everyone praised the serene gardens, great service, and delicious grilled tilapia and luwombo. Can’t wait for the rooms to open!',
    approved: true,
    createdAt: '2026-11-03',
  },
  {
    id: 'rev-3',
    guestName: 'Beatrice Nambi',
    origin: 'Jinja, Uganda',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1561406636-b80293969660?auto=format&fit=crop&w=300&h=300&q=80',
    comment:
      'Warm hospitality from the moment we arrived. My favorite spot in Jinja for weekend swimming, fresh juice, and dinner with family and friends.',
    approved: true,
    createdAt: '2026-11-28',
  },
];

export const DEFAULT_KNOWLEDGE: KnowledgeEntry[] = [
  {
    id: 'kb-1',
    topic: 'Check-in & Check-out',
    question: 'What are your check-in and check-out times?',
    answer: 'Check-in begins at 2:00 PM and check-out is at 11:00 AM. Early check-in or late check-out can be requested subject to availability.',
  },
  {
    id: 'kb-2',
    topic: 'Swimming Pool',
    question: 'Is the swimming pool open to non-residents?',
    answer: 'Yes! Both residents and day guests can enjoy our spacious main swimming pool and dedicated children’s pool.',
  },
  {
    id: 'kb-3',
    topic: 'Cancellation Policy',
    question: 'What is your cancellation policy?',
    answer: 'Free cancellation or date changes up to 48 hours before arrival. For same-day changes, please call 0754 383 359 or 0772 221 673.',
  },
  {
    id: 'kb-4',
    topic: 'Mobile Money Payments',
    question: 'Can I pay using MTN Mobile Money or Airtel Money?',
    answer: 'Yes, we accept MTN Mobile Money, Airtel Money, and Pay at Hotel reservations. Enter your transaction reference during booking for quick confirmation.',
  },
];

export const DEFAULT_BOOKINGS: Booking[] = [
  {
    id: 'bk-seed-1',
    referenceCode: 'JCH-2026-1042',
    guestName: 'Ronald Ssekandi',
    guestPhone: '0772 554 190',
    guestEmail: 'ronald.s@example.com',
    roomId: 'room-deluxe',
    roomName: 'Deluxe Poolside Room',
    checkIn: '2026-12-26',
    checkOut: '2026-12-28',
    nights: 2,
    guests: 2,
    totalUgx: 520000,
    paymentMethod: 'MTN Mobile Money',
    transactionId: 'MTN291048271',
    specialRequests: 'Quiet room facing the pool please.',
    status: 'Pending',
    createdAt: '2026-12-20T09:15:00Z',
  },
  {
    id: 'bk-seed-2',
    referenceCode: 'JCH-2026-1039',
    guestName: 'Miriam Akello',
    guestPhone: '0754 912 308',
    guestEmail: 'miriam.a@example.com',
    roomId: 'room-family',
    roomName: 'Family Deluxe Room',
    checkIn: '2026-12-29',
    checkOut: '2027-01-01',
    nights: 3,
    guests: 4,
    totalUgx: 1350000,
    paymentMethod: 'Pay at Hotel',
    specialRequests: 'Traveling with two children.',
    status: 'Confirmed',
    createdAt: '2026-12-19T14:40:00Z',
  },
];

export const DEFAULT_MESSAGES: HotelMessage[] = [
  {
    id: 'msg-seed-1',
    type: 'event',
    name: 'Peter Kato',
    email: 'peter.kato@example.com',
    phone: '0782 400 112',
    details: 'Interested in a poolside garden wedding reception for ~180 guests in March 2027.',
    read: false,
    createdAt: '2026-12-20T11:20:00Z',
  },
];

export const JINJA_ATTRACTIONS = [
  {
    title: 'Source of the Nile',
    distance: '15–25 min drive',
    description: 'Take a scenic boat cruise to the legendary point where Africa’s longest river begins its journey north (~8 km away).',
    image: 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'White Water Rafting',
    distance: '30–40 min drive',
    description: 'Experience world-class Grade 5 rapids along the mighty Nile departing from the Bujagali adventure bases (~16 km away).',
    image: 'https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Itanda Falls',
    distance: '50–60 min drive',
    description: 'Marvel at powerful cascading waterfalls, lush riverbanks, and peaceful picnic viewpoints along the Jinja–Kayunga road.',
    image: 'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Bujagali & Craft Markets',
    distance: '30–40 min drive',
    description: 'Discover vibrant handmade baskets, Ugandan art, local coffee, and laid-back riverside cafes near Bujagali.',
    image: 'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=900&q=80',
  },
];
