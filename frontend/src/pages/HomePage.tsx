import React, { useState } from 'react';
import { Navbar } from '../components/Navbar';
import { Hero } from '../components/Hero';
import { AboutSection } from '../components/AboutSection';
import { RoomsSection } from '../components/RoomsSection';
import { DiningSection } from '../components/DiningSection';
import { EventsSection } from '../components/EventsSection';
import { JinjaSection } from '../components/JinjaSection';
import { GallerySection } from '../components/GallerySection';
import { TestimonialsSection } from '../components/TestimonialsSection';
import { ContactSection } from '../components/ContactSection';
import { Footer } from '../components/Footer';
import { BookingModal } from '../components/BookingModal';
import { FloatingWidgets } from '../components/FloatingWidgets';
import type { BookingDraft, Room } from '../types';

export const HomePage: React.FC = () => {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingDraft, setBookingDraft] = useState<BookingDraft | undefined>(undefined);

  const openBooking = (draft?: BookingDraft) => {
    setBookingDraft(draft);
    setBookingOpen(true);
  };

  const handleBookRoom = (room: Room) => {
    openBooking({ roomId: room.id });
  };

  return (
    <div className="min-h-screen bg-cream-50">
      <Navbar onBookNow={() => openBooking()} />
      <main>
        <Hero onCheckAvailability={(draft) => openBooking(draft)} />
        <AboutSection />
        <RoomsSection onBookRoom={handleBookRoom} />
        <DiningSection />
        <EventsSection />
        <JinjaSection />
        <GallerySection />
        <TestimonialsSection />
        <ContactSection />
      </main>
      <Footer />

      <BookingModal
        open={bookingOpen}
        draft={bookingDraft}
        onClose={() => setBookingOpen(false)}
      />
      <FloatingWidgets onOpenBooking={() => openBooking()} />
    </div>
  );
};
