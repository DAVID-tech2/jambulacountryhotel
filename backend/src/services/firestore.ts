import admin from 'firebase-admin';

let dbInstance: admin.firestore.Firestore | null = null;

function initFirebaseAdmin(): admin.firestore.Firestore | null {
  if (dbInstance) return dbInstance;
  try {
    if (admin.apps.length > 0) {
      dbInstance = admin.firestore();
      return dbInstance;
    }

    const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    if (rawJson && rawJson.trim().startsWith('{')) {
      const serviceAccount = JSON.parse(rawJson);
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
      dbInstance = admin.firestore();
      return dbInstance;
    }

    const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
    const rawKey = process.env.FIREBASE_PRIVATE_KEY;
    const privateKey = rawKey
      ? rawKey
          .trim()
          .replace(/^["']|["']$/g, '')
          .replace(/\\\\n/g, '\n')
          .replace(/\\n/g, '\n')
          .replace(/\r\n/g, '\n')
      : undefined;

    if (projectId && clientEmail && privateKey) {
      admin.initializeApp({
        credential: admin.credential.cert({ projectId, clientEmail, privateKey }),
      });
      dbInstance = admin.firestore();
      return dbInstance;
    }

    return null;
  } catch (err) {
    console.warn('Firebase Admin not initialized, using built-in default hotel knowledge:', (err as Error).message);
    return null;
  }
}

export const db = initFirebaseAdmin();

export interface HotelContext {
  settings: {
    hotelName: string;
    tagline: string;
    phonePrimary: string;
    phoneSecondary: string;
    whatsappNumber: string;
    email: string;
    address: string;
    checkInTime: string;
    checkOutTime: string;
    mtnMerchantCode: string;
    airtelMerchantCode: string;
    usdRate: number;
  };
  rooms: Array<{
    name: string;
    category: string;
    priceUgx: number;
    maxGuests: number;
    available: boolean;
    amenities: string[];
    description: string;
  }>;
  menu: Array<{
    name: string;
    category: string;
    priceUgx: number;
    description: string;
  }>;
  knowledgeBase: Array<{
    topic: string;
    question: string;
    answer: string;
  }>;
  events: Array<{
    title: string;
    capacity: string;
    priceLabel: string;
    description: string;
  }>;
}

const DEFAULT_CONTEXT: HotelContext = {
  settings: {
    hotelName: 'Jambula Country Hotel',
    tagline: 'Reconnect. Refresh. Relax',
    phonePrimary: '0754 383 359',
    phoneSecondary: '0772 221 673',
    whatsappNumber: '256754383359',
    email: 'info@jambulacountryhotel.com',
    address: 'Jinja, Uganda',
    checkInTime: '2:00 PM',
    checkOutTime: '11:00 AM',
    mtnMerchantCode: '123456',
    airtelMerchantCode: '654321',
    usdRate: 3700,
  },
  rooms: [
    {
      name: 'Standard Room',
      category: 'Standard',
      priceUgx: 180000,
      maxGuests: 2,
      available: false,
      amenities: ['Free Wi-Fi', 'Breakfast Included', 'Garden View', 'Hot Shower', 'Smart TV'],
      description: 'Coming soon — final finishing touches underway. Cozy en-suite room with crisp linens and serene garden views.',
    },
    {
      name: 'Deluxe Poolside Room',
      category: 'Deluxe',
      priceUgx: 260000,
      maxGuests: 2,
      available: false,
      amenities: ['Pool View', 'Air Conditioning', 'Free Wi-Fi', 'Breakfast Included', 'Work Desk'],
      description: 'Coming soon — bright, spacious room overlooking our crystal-blue swimming pool and lush lawns.',
    },
    {
      name: 'Executive Suite',
      category: 'Suite',
      priceUgx: 380000,
      maxGuests: 3,
      available: false,
      amenities: ['King Bed', 'Lounge Area', 'AC', 'Work Desk', 'Mini Fridge', 'Breakfast Included'],
      description: 'Coming soon — refined suite ideal for business travelers and couples seeking elevated comfort.',
    },
    {
      name: 'Family Deluxe Room',
      category: 'Family',
      priceUgx: 450000,
      maxGuests: 4,
      available: false,
      amenities: ['Two Double Beds', 'Pool Access', 'Free Wi-Fi', 'Breakfast Included', 'Hot Shower'],
      description: 'Coming soon — generous twin-double hotel room designed for families and small groups visiting Jinja.',
    },
  ],
  menu: [
    { name: 'Country English & Ugandan Breakfast', category: 'Breakfast', priceUgx: 35000, description: 'Eggs to order, sausages, baked beans, mushrooms, toast, tropical fruit, and Ugandan coffee or spiced tea.' },
    { name: 'Traditional Katogo (Matooke & Beef)', category: 'Breakfast', priceUgx: 28000, description: 'Steamed green bananas simmered with tender beef or groundnut sauce, avocado, and black tea.' },
    { name: 'Traditional Chicken / Beef Luwombo', category: 'Main Dishes', priceUgx: 45000, description: 'Slow-steamed in banana leaves with rich peanut sauce, served with matooke, posho, rice, and chapati.' },
    { name: 'Fresh Lake Victoria Whole Tilapia', category: 'Main Dishes', priceUgx: 50000, description: 'Whole fresh Nile tilapia grilled or pan-seared with lemon-butter, tartar sauce, chips or posho, and kachumbari.' },
    { name: 'Herb-Crusted Nile Perch Fillet', category: 'Main Dishes', priceUgx: 55000, description: 'Pan-seared Lake Victoria Nile perch fillet in garlic-herb butter with roasted baby potatoes and garden vegetables.' },
    { name: 'Prime Beef Fillet Pepper Steak', category: 'Grill', priceUgx: 58000, description: 'Tender Ugandan beef medallion with creamy green peppercorn or mushroom sauce, served with chips or mash.' },
    { name: 'Charcoal-Grilled Half Chicken & Chips', category: 'Grill', priceUgx: 42000, description: 'Flame-roasted herb chicken served with golden chips, steamed white rice, and garden salad.' },
    { name: 'Fresh Ugandan Passion & Mango Juice', category: 'Drinks', priceUgx: 14000, description: 'Freshly pressed chilled Ugandan passion fruit and ripe mango juice with mint.' },
  ],
  knowledgeBase: [
    {
      topic: 'Swimming Pool',
      question: 'Do you have a swimming pool for day visitors?',
      answer: 'Yes! Jambula Country Hotel features a spacious main swimming pool and a dedicated kids pool surrounded by lush gardens. In-house guests swim free; day visitors are welcome too.',
    },
    {
      topic: 'Check-in / Check-out',
      question: 'What are check-in and check-out times?',
      answer: 'Check-in is from 2:00 PM and check-out is at 11:00 AM. Early check-in or late check-out can be arranged subject to availability.',
    },
    {
      topic: 'Payments',
      question: 'How can I pay for a booking?',
      answer: 'You can reserve with Pay at Hotel, or pay conveniently via MTN Mobile Money or Airtel Money and submit your Transaction ID during booking for instant verification.',
    },
    {
      topic: 'Nearby Attractions',
      question: 'What is near Jambula Country Hotel in Jinja?',
      answer: 'We are located in Jinja, Uganda — convenient for visiting the Source of the Nile, White Water Rafting, Itanda Falls, Bujagali, and Jinja craft markets.',
    },
  ],
  events: [
    {
      title: 'Poolside Garden Weddings',
      capacity: 'Up to 300 guests',
      priceLabel: 'Custom Packages',
      description: 'Host unforgettable ceremonies and evening receptions beside our illuminated pool and manicured lawns.',
    },
    {
      title: 'Corporate Conferences & Retreats',
      capacity: '20 – 150 delegates',
      priceLabel: 'From UGX 85,000 / delegate',
      description: 'Quiet executive setup with high-speed Wi-Fi, projector support, tea breaks, and buffet lunch.',
    },
  ],
};

export async function getLiveHotelContext(): Promise<HotelContext> {
  const firestore = initFirebaseAdmin();
  if (!firestore) return DEFAULT_CONTEXT;

  try {
    const [settingsSnap, roomsSnap, menuSnap, kbSnap, eventsSnap] = await Promise.all([
      firestore.collection('site_settings').doc('main').get(),
      firestore.collection('rooms').get(),
      firestore.collection('menu_items').get(),
      firestore.collection('ai_knowledge_base').get(),
      firestore.collection('events').get(),
    ]);

    const settings = settingsSnap.exists
      ? { ...DEFAULT_CONTEXT.settings, ...(settingsSnap.data() as Partial<HotelContext['settings']>) }
      : DEFAULT_CONTEXT.settings;

    const rooms = roomsSnap.empty
      ? DEFAULT_CONTEXT.rooms
      : roomsSnap.docs.map((d) => d.data() as HotelContext['rooms'][number]);

    const menu = menuSnap.empty
      ? DEFAULT_CONTEXT.menu
      : menuSnap.docs.map((d) => d.data() as HotelContext['menu'][number]);

    const knowledgeBase = kbSnap.empty
      ? DEFAULT_CONTEXT.knowledgeBase
      : kbSnap.docs.map((d) => d.data() as HotelContext['knowledgeBase'][number]);

    const events = eventsSnap.empty
      ? DEFAULT_CONTEXT.events
      : eventsSnap.docs.map((d) => d.data() as HotelContext['events'][number]);

    return { settings, rooms, menu, knowledgeBase, events };
  } catch (err) {
    console.warn('Error reading Firestore context, falling back to defaults:', (err as Error).message);
    return DEFAULT_CONTEXT;
  }
}

export async function saveChatLead(lead: {
  name: string;
  phone: string;
  email?: string;
  message: string;
  source: string;
}): Promise<void> {
  const firestore = initFirebaseAdmin();
  if (!firestore) return;
  try {
    await firestore.collection('messages').add({
      ...lead,
      type: 'ai_lead',
      read: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  } catch (err) {
    console.warn('Failed to save chat lead:', (err as Error).message);
  }
}
