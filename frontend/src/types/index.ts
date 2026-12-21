export type Currency = 'UGX' | 'USD';

export interface SiteSettings {
  hotelName: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  aboutHeading: string;
  aboutBody: string;
  aboutBodySecondary: string;
  phonePrimary: string;
  phoneSecondary: string;
  whatsappNumber: string; // e.g. 256754383359
  email: string;
  address: string;
  mapsEmbedUrl: string;
  directionsUrl: string;
  checkInTime: string;
  checkOutTime: string;
  mtnMerchantCode: string;
  airtelMerchantCode: string;
  usdRate: number;
  heroSlides: string[];
  featuredBannerImage: string;
  socialFacebook: string;
  socialInstagram: string;
  socialTiktok: string;
}

export interface Room {
  id: string;
  name: string;
  category: 'Standard' | 'Deluxe' | 'Suite' | 'Family';
  priceUgx: number;
  maxGuests: number;
  bedType: string;
  sizeSqm: number;
  available: boolean;
  featured?: boolean;
  description: string;
  amenities: string[];
  images: string[];
}

export interface MenuItem {
  id: string;
  name: string;
  category: 'Breakfast' | 'Main Dishes' | 'Grill' | 'Drinks';
  priceUgx: number;
  description: string;
  image?: string;
  featured?: boolean;
}

export interface EventPackage {
  id: string;
  title: string;
  type: 'Wedding' | 'Conference' | 'Celebration' | 'Retreat';
  capacity: string;
  priceLabel: string;
  description: string;
  features: string[];
  image: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Rooms' | 'Grounds' | 'Dining' | 'Events';
  image: string;
}

export interface Testimonial {
  id: string;
  guestName: string;
  origin: string;
  rating: number;
  comment: string;
  avatar?: string;
  approved: boolean;
  createdAt: string;
}

export interface KnowledgeEntry {
  id: string;
  topic: string;
  question: string;
  answer: string;
}

export type BookingStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Checked-In'
  | 'Completed'
  | 'Cancelled';

export interface Booking {
  id: string;
  referenceCode: string;
  guestName: string;
  guestPhone: string;
  guestEmail: string;
  roomId: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  totalUgx: number;
  paymentMethod: 'Pay at Hotel' | 'MTN Mobile Money' | 'Airtel Money';
  transactionId?: string;
  specialRequests?: string;
  status: BookingStatus;
  createdAt: string;
}

export interface HotelMessage {
  id: string;
  type: 'contact' | 'dining' | 'event' | 'newsletter' | 'ai_lead';
  name: string;
  email: string;
  phone: string;
  details: string;
  read: boolean;
  createdAt: string;
}

export interface BookingDraft {
  roomId?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
}
