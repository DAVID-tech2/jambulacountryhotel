import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  where,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';
import {
  DEFAULT_SETTINGS,
  DEFAULT_ROOMS,
  DEFAULT_MENU,
  DEFAULT_EVENTS,
  DEFAULT_GALLERY,
  DEFAULT_TESTIMONIALS,
  DEFAULT_KNOWLEDGE,
  DEFAULT_BOOKINGS,
  DEFAULT_MESSAGES,
} from '../data/defaultData';
import type {
  Currency,
  SiteSettings,
  Room,
  MenuItem,
  EventPackage,
  GalleryItem,
  Testimonial,
  KnowledgeEntry,
  Booking,
  BookingStatus,
  HotelMessage,
} from '../types';

const STORAGE_KEY = 'jambula_hotel_state_v10';
const API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'https://jambulacountryhotel.onrender.com';

interface DataContextValue {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  settings: SiteSettings;
  rooms: Room[];
  menu: MenuItem[];
  events: EventPackage[];
  gallery: GalleryItem[];
  testimonials: Testimonial[];
  knowledgeBase: KnowledgeEntry[];
  bookings: Booking[];
  messages: HotelMessage[];
  loading: boolean;
  firebaseActive: boolean;

  updateSettings: (next: Partial<SiteSettings>) => Promise<void>;
  saveRoom: (room: Room) => Promise<void>;
  deleteRoom: (id: string) => Promise<void>;
  saveMenuItem: (item: MenuItem) => Promise<void>;
  deleteMenuItem: (id: string) => Promise<void>;
  saveEvent: (evt: EventPackage) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  addGalleryItem: (item: GalleryItem) => Promise<void>;
  deleteGalleryItem: (id: string) => Promise<void>;
  addTestimonial: (t: Omit<Testimonial, 'id' | 'createdAt'>) => Promise<void>;
  updateTestimonialApproval: (id: string, approved: boolean) => Promise<void>;
  deleteTestimonial: (id: string) => Promise<void>;
  saveKnowledgeEntry: (entry: KnowledgeEntry) => Promise<void>;
  deleteKnowledgeEntry: (id: string) => Promise<void>;
  createBooking: (booking: Omit<Booking, 'id' | 'createdAt' | 'status'>) => Promise<Booking>;
  updateBookingStatus: (id: string, status: BookingStatus) => Promise<void>;
  addMessage: (msg: Omit<HotelMessage, 'id' | 'createdAt' | 'read'>) => Promise<void>;
  markMessageRead: (id: string, read: boolean) => Promise<void>;
}

const DataContext = createContext<DataContextValue | null>(null);

function loadLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY}_${key}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveLocal<T>(key: string, value: T) {
  try {
    localStorage.setItem(`${STORAGE_KEY}_${key}`, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currency, setCurrency] = useState<Currency>('UGX');
  const [settings, setSettings] = useState<SiteSettings>(() => loadLocal('settings', DEFAULT_SETTINGS));
  const [rooms, setRooms] = useState<Room[]>(() => loadLocal('rooms', DEFAULT_ROOMS));
  const [menu, setMenu] = useState<MenuItem[]>(() => loadLocal('menu', DEFAULT_MENU));
  const [events, setEvents] = useState<EventPackage[]>(() => loadLocal('events', DEFAULT_EVENTS));
  const [gallery, setGallery] = useState<GalleryItem[]>(() => loadLocal('gallery', DEFAULT_GALLERY));
  const [testimonials, setTestimonials] = useState<Testimonial[]>(() => loadLocal('testimonials', DEFAULT_TESTIMONIALS));
  const [knowledgeBase, setKnowledgeBase] = useState<KnowledgeEntry[]>(() => loadLocal('kb', DEFAULT_KNOWLEDGE));
  const [bookings, setBookings] = useState<Booking[]>(() => loadLocal('bookings', DEFAULT_BOOKINGS));
  const [messages, setMessages] = useState<HotelMessage[]>(() => loadLocal('messages', DEFAULT_MESSAGES));
  const [loading, setLoading] = useState<boolean>(isFirebaseConfigured);

  // Sync with Firestore if configured
  useEffect(() => {
    if (!isFirebaseConfigured || !db) {
      setLoading(false);
      return;
    }
    const firestore = db;
    const unsubs: Array<() => void> = [];

    const hydrate = async () => {
      try {
        const sSnap = await getDoc(doc(firestore, 'site_settings', 'main'));
        if (sSnap.exists()) {
          setSettings({ ...DEFAULT_SETTINGS, ...(sSnap.data() as Partial<SiteSettings>) });
        }
        const collections: Array<{
          name: string;
          apply: (items: any[]) => void;
        }> = [
          { name: 'rooms', apply: (items) => items.length && setRooms(items) },
          { name: 'menu_items', apply: (items) => items.length && setMenu(items) },
          { name: 'events', apply: (items) => items.length && setEvents(items) },
          { name: 'gallery', apply: (items) => items.length && setGallery(items) },
          { name: 'ai_knowledge_base', apply: (items) => items.length && setKnowledgeBase(items) },
        ];
        await Promise.all([
          ...collections.map(async (c) => {
            const snap = await getDocs(collection(firestore, c.name));
            if (!snap.empty) {
              c.apply(snap.docs.map((d) => ({ ...d.data(), id: d.id })));
            }
          }),
          // Testimonials rule requires public reads to filter by approved == true
          getDocs(query(collection(firestore, 'testimonials'), where('approved', '==', true)))
            .then((snap) => {
              if (!snap.empty) {
                setTestimonials(snap.docs.map((d) => ({ ...d.data(), id: d.id } as Testimonial)));
              }
            })
            .catch(() => {}),
        ]);
      } catch (err) {
        console.warn('Firestore initial hydrate fell back to defaults:', err);
      } finally {
        setLoading(false);
      }
    };
    hydrate();

    // Live listeners for bookings & messages (admin stays real-time)
    try {
      const bq = query(collection(firestore, 'bookings'), orderBy('createdAt', 'desc'));
      unsubs.push(
        onSnapshot(
          bq,
          (snap) => {
            if (!snap.empty) {
              setBookings(snap.docs.map((d) => ({ ...d.data(), id: d.id } as Booking)));
            }
          },
          () => {}
        )
      );
      const mq = query(collection(firestore, 'messages'), orderBy('createdAt', 'desc'));
      unsubs.push(
        onSnapshot(
          mq,
          (snap) => {
            if (!snap.empty) {
              setMessages(snap.docs.map((d) => ({ ...d.data(), id: d.id } as HotelMessage)));
            }
          },
          () => {}
        )
      );
    } catch {
      // Ignore if Firestore rules restrict unauthenticated list reads
    }

    return () => unsubs.forEach((u) => u());
  }, []);

  // Persist local mirror so offline / unconfigured preview retains edits
  useEffect(() => saveLocal('settings', settings), [settings]);
  useEffect(() => saveLocal('rooms', rooms), [rooms]);
  useEffect(() => saveLocal('menu', menu), [menu]);
  useEffect(() => saveLocal('events', events), [events]);
  useEffect(() => saveLocal('gallery', gallery), [gallery]);
  useEffect(() => saveLocal('testimonials', testimonials), [testimonials]);
  useEffect(() => saveLocal('kb', knowledgeBase), [knowledgeBase]);
  useEffect(() => saveLocal('bookings', bookings), [bookings]);
  useEffect(() => saveLocal('messages', messages), [messages]);

  const updateSettings = useCallback(async (next: Partial<SiteSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...next };
      if (isFirebaseConfigured && db) {
        setDoc(doc(db, 'site_settings', 'main'), updated, { merge: true }).catch(console.warn);
      }
      return updated;
    });
  }, []);

  const saveRoom = useCallback(async (room: Room) => {
    setRooms((prev) => {
      const exists = prev.some((r) => r.id === room.id);
      return exists ? prev.map((r) => (r.id === room.id ? room : r)) : [room, ...prev];
    });
    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'rooms', room.id), room, { merge: true }).catch(console.warn);
    }
  }, []);

  const deleteRoom = useCallback(async (id: string) => {
    setRooms((prev) => prev.filter((r) => r.id !== id));
    if (isFirebaseConfigured && db) {
      await deleteDoc(doc(db, 'rooms', id)).catch(console.warn);
    }
  }, []);

  const saveMenuItem = useCallback(async (item: MenuItem) => {
    setMenu((prev) => {
      const exists = prev.some((m) => m.id === item.id);
      return exists ? prev.map((m) => (m.id === item.id ? item : m)) : [item, ...prev];
    });
    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'menu_items', item.id), item, { merge: true }).catch(console.warn);
    }
  }, []);

  const deleteMenuItem = useCallback(async (id: string) => {
    setMenu((prev) => prev.filter((m) => m.id !== id));
    if (isFirebaseConfigured && db) {
      await deleteDoc(doc(db, 'menu_items', id)).catch(console.warn);
    }
  }, []);

  const saveEvent = useCallback(async (evt: EventPackage) => {
    setEvents((prev) => {
      const exists = prev.some((e) => e.id === evt.id);
      return exists ? prev.map((e) => (e.id === evt.id ? evt : e)) : [evt, ...prev];
    });
    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'events', evt.id), evt, { merge: true }).catch(console.warn);
    }
  }, []);

  const deleteEvent = useCallback(async (id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id));
    if (isFirebaseConfigured && db) {
      await deleteDoc(doc(db, 'events', id)).catch(console.warn);
    }
  }, []);

  const addGalleryItem = useCallback(async (item: GalleryItem) => {
    setGallery((prev) => [item, ...prev]);
    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'gallery', item.id), item, { merge: true }).catch(console.warn);
    }
  }, []);

  const deleteGalleryItem = useCallback(async (id: string) => {
    setGallery((prev) => prev.filter((g) => g.id !== id));
    if (isFirebaseConfigured && db) {
      await deleteDoc(doc(db, 'gallery', id)).catch(console.warn);
    }
  }, []);

  const addTestimonial = useCallback(async (t: Omit<Testimonial, 'id' | 'createdAt'>) => {
    const newItem: Testimonial = {
      ...t,
      id: `rev-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setTestimonials((prev) => [newItem, ...prev]);
    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'testimonials', newItem.id), newItem).catch(console.warn);
    }
  }, []);

  const updateTestimonialApproval = useCallback(async (id: string, approved: boolean) => {
    setTestimonials((prev) => prev.map((t) => (t.id === id ? { ...t, approved } : t)));
    if (isFirebaseConfigured && db) {
      await updateDoc(doc(db, 'testimonials', id), { approved }).catch(console.warn);
    }
  }, []);

  const deleteTestimonial = useCallback(async (id: string) => {
    setTestimonials((prev) => prev.filter((t) => t.id !== id));
    if (isFirebaseConfigured && db) {
      await deleteDoc(doc(db, 'testimonials', id)).catch(console.warn);
    }
  }, []);

  const saveKnowledgeEntry = useCallback(async (entry: KnowledgeEntry) => {
    setKnowledgeBase((prev) => {
      const exists = prev.some((k) => k.id === entry.id);
      return exists ? prev.map((k) => (k.id === entry.id ? entry : k)) : [entry, ...prev];
    });
    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'ai_knowledge_base', entry.id), entry, { merge: true }).catch(console.warn);
    }
  }, []);

  const deleteKnowledgeEntry = useCallback(async (id: string) => {
    setKnowledgeBase((prev) => prev.filter((k) => k.id !== id));
    if (isFirebaseConfigured && db) {
      await deleteDoc(doc(db, 'ai_knowledge_base', id)).catch(console.warn);
    }
  }, []);

  const createBooking = useCallback(async (bookingInput: Omit<Booking, 'id' | 'createdAt' | 'status'>) => {
    const created: Booking = {
      ...bookingInput,
      id: `bk-${Date.now()}`,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };
    setBookings((prev) => [created, ...prev]);

    if (isFirebaseConfigured && db) {
      addDoc(collection(db, 'bookings'), created).catch(console.warn);
    }

    // Fire-and-forget backend email alert
    fetch(`${API_BASE}/api/alerts/booking`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(created),
    }).catch(() => {});

    return created;
  }, []);

  const updateBookingStatus = useCallback(async (id: string, status: BookingStatus) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
    if (isFirebaseConfigured && db) {
      await updateDoc(doc(db, 'bookings', id), { status }).catch(console.warn);
    }
  }, []);

  const addMessage = useCallback(async (msg: Omit<HotelMessage, 'id' | 'createdAt' | 'read'>) => {
    const created: HotelMessage = {
      ...msg,
      id: `msg-${Date.now()}`,
      read: false,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [created, ...prev]);
    if (isFirebaseConfigured && db) {
      addDoc(collection(db, 'messages'), created).catch(console.warn);
    }
    fetch(`${API_BASE}/api/alerts/inquiry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(msg),
    }).catch(() => {});
  }, []);

  const markMessageRead = useCallback(async (id: string, read: boolean) => {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, read } : m)));
    if (isFirebaseConfigured && db) {
      await updateDoc(doc(db, 'messages', id), { read }).catch(console.warn);
    }
  }, []);

  return (
    <DataContext.Provider
      value={{
        currency,
        setCurrency,
        settings,
        rooms,
        menu,
        events,
        gallery,
        testimonials,
        knowledgeBase,
        bookings,
        messages,
        loading,
        firebaseActive: isFirebaseConfigured,
        updateSettings,
        saveRoom,
        deleteRoom,
        saveMenuItem,
        deleteMenuItem,
        saveEvent,
        deleteEvent,
        addGalleryItem,
        deleteGalleryItem,
        addTestimonial,
        updateTestimonialApproval,
        deleteTestimonial,
        saveKnowledgeEntry,
        deleteKnowledgeEntry,
        createBooking,
        updateBookingStatus,
        addMessage,
        markMessageRead,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside DataProvider');
  return ctx;
}
