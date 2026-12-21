import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  CheckCircle2,
  Printer,
  Smartphone,
  Building2,
  MessageCircle,
  Calendar,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import {
  buildWhatsAppUrl,
  calculateNights,
  formatMoney,
  generateBookingReference,
} from '../lib/utils';
import type { Booking, BookingDraft } from '../types';

interface BookingModalProps {
  open: boolean;
  draft?: BookingDraft;
  onClose: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({ open, draft, onClose }) => {
  const { rooms, settings, currency, createBooking } = useData();

  const today = new Date();
  const tomorrow = new Date(today.getTime() + 86400000);
  const toISO = (d: Date) => d.toISOString().split('T')[0];

  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [roomId, setRoomId] = useState(draft?.roomId || rooms[0]?.id || '');
  const [checkIn, setCheckIn] = useState(draft?.checkIn || toISO(today));
  const [checkOut, setCheckOut] = useState(draft?.checkOut || toISO(tomorrow));
  const [guests, setGuests] = useState(draft?.guests || 2);
  const [specialRequests, setSpecialRequests] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<
    'Pay at Hotel' | 'MTN Mobile Money' | 'Airtel Money'
  >('Pay at Hotel');
  const [transactionId, setTransactionId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<Booking | null>(null);

  useEffect(() => {
    if (open) {
      setConfirmed(null);
      if (draft?.roomId) setRoomId(draft.roomId);
      else if (!roomId && rooms[0]) setRoomId(rooms[0].id);
      if (draft?.checkIn) setCheckIn(draft.checkIn);
      if (draft?.checkOut) setCheckOut(draft.checkOut);
      if (draft?.guests) setGuests(draft.guests);
    }
  }, [open, draft, rooms, roomId]);

  const selectedRoom = rooms.find((r) => r.id === roomId) || rooms[0];
  const nights = calculateNights(checkIn, checkOut);
  const totalUgx = (selectedRoom?.priceUgx || 0) * nights;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoom) return;
    setSubmitting(true);
    try {
      const booking = await createBooking({
        referenceCode: generateBookingReference(),
        guestName: guestName.trim(),
        guestPhone: guestPhone.trim(),
        guestEmail: guestEmail.trim(),
        roomId: selectedRoom.id,
        roomName: selectedRoom.name,
        checkIn,
        checkOut,
        nights,
        guests,
        totalUgx,
        paymentMethod,
        transactionId: paymentMethod === 'Pay at Hotel' ? '' : transactionId.trim(),
        specialRequests: specialRequests.trim(),
      });
      setConfirmed(booking);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/80 p-3 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 18 }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-stone-100 bg-forest-900 px-6 py-4 text-white">
              <div>
                <h2 className="font-serif text-2xl font-bold leading-none">
                  {confirmed ? 'Reservation Confirmed' : 'Book Your Stay'}
                </h2>
                <p className="mt-1 text-xs text-gold-200">{settings.hotelName} · {settings.address}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                aria-label="Close booking dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {confirmed ? (
              /* Confirmation / Printable Receipt Screen */
              <div id="printable-receipt" className="p-6 sm:p-8">
                <div className="text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h3 className="mt-4 font-serif text-3xl font-bold text-forest-900">
                    We Can’t Wait to Welcome You!
                  </h3>
                  <p className="mt-1 text-sm text-stone-500">
                    Your booking has been saved and sent to our reception team.
                  </p>
                  <div className="mt-4 inline-block rounded-2xl border-2 border-dashed border-gold-400 bg-cream-50 px-6 py-3">
                    <span className="block text-[10px] font-bold uppercase tracking-widest text-stone-500">
                      Booking Reference Code
                    </span>
                    <span className="font-mono text-2xl font-bold tracking-wider text-forest-900">
                      {confirmed.referenceCode}
                    </span>
                  </div>
                </div>

                <div className="mt-6 space-y-2.5 rounded-2xl border border-stone-200 bg-cream-50 p-5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-stone-500">Guest</span>
                    <span className="font-semibold text-forest-900">{confirmed.guestName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">Phone</span>
                    <span className="font-semibold">{confirmed.guestPhone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">Room</span>
                    <span className="font-semibold text-forest-900">{confirmed.roomName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">Dates</span>
                    <span className="font-semibold">
                      {confirmed.checkIn} → {confirmed.checkOut} ({confirmed.nights}{' '}
                      {confirmed.nights === 1 ? 'night' : 'nights'})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">Guests</span>
                    <span className="font-semibold">{confirmed.guests}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">Payment Method</span>
                    <span className="font-semibold">{confirmed.paymentMethod}</span>
                  </div>
                  {confirmed.transactionId && (
                    <div className="flex justify-between">
                      <span className="text-stone-500">Transaction ID</span>
                      <span className="font-mono font-semibold text-forest-900">
                        {confirmed.transactionId}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-stone-200 pt-2.5 text-base font-bold text-forest-900">
                    <span>Total Amount</span>
                    <span>
                      {formatMoney(confirmed.totalUgx, 'UGX', settings.usdRate)}{' '}
                      <span className="text-xs font-normal text-stone-500">
                        ({formatMoney(confirmed.totalUgx, 'USD', settings.usdRate)})
                      </span>
                    </span>
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-forest-900/20 px-4 py-3 text-sm font-bold text-forest-900 hover:bg-forest-50"
                  >
                    <Printer className="h-4 w-4" />
                    Print Receipt
                  </button>
                  <a
                    href={buildWhatsAppUrl(
                      settings.whatsappNumber,
                      `Hello Jambula Country Hotel! I just made booking ${confirmed.referenceCode} for ${confirmed.roomName} (${confirmed.checkIn} to ${confirmed.checkOut}). Guest: ${confirmed.guestName}.`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-700"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Confirm on WhatsApp
                  </a>
                </div>
              </div>
            ) : (
              /* Booking Form */
              <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-8">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-stone-500">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="e.g. Sarah Nakato"
                      className="w-full rounded-xl border border-stone-200 bg-cream-50 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-stone-500">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      placeholder="e.g. 0754 383 359"
                      className="w-full rounded-xl border border-stone-200 bg-cream-50 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-stone-500">
                      Email Address (optional)
                    </label>
                    <input
                      type="email"
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-stone-200 bg-cream-50 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-stone-500">
                      Select Room *
                    </label>
                    <select
                      value={roomId}
                      onChange={(e) => setRoomId(e.target.value)}
                      className="w-full rounded-xl border border-stone-200 bg-cream-50 px-3.5 py-2.5 text-sm font-medium outline-none focus:border-forest-700"
                    >
                      {rooms.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name} — {formatMoney(r.priceUgx, currency, settings.usdRate)} / night
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-stone-500">
                      <Calendar className="h-3.5 w-3.5 text-gold-600" /> Check-In *
                    </label>
                    <input
                      type="date"
                      required
                      min={toISO(today)}
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      className="w-full rounded-xl border border-stone-200 bg-cream-50 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
                    />
                  </div>
                  <div>
                    <label className="mb-1 flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-stone-500">
                      <Calendar className="h-3.5 w-3.5 text-gold-600" /> Check-Out *
                    </label>
                    <input
                      type="date"
                      required
                      min={checkIn}
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="w-full rounded-xl border border-stone-200 bg-cream-50 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-stone-500">
                      Number of Guests
                    </label>
                    <select
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value))}
                      className="w-full rounded-xl border border-stone-200 bg-cream-50 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
                    >
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? 'Guest' : 'Guests'}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Price Summary */}
                <div className="flex items-center justify-between rounded-2xl border border-gold-200 bg-gold-50/70 px-5 py-3.5">
                  <div className="text-xs text-stone-600">
                    <span className="font-bold text-forest-900">{selectedRoom?.name}</span>
                    <span className="block">
                      {nights} {nights === 1 ? 'night' : 'nights'} ×{' '}
                      {formatMoney(selectedRoom?.priceUgx || 0, currency, settings.usdRate)}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-stone-500">
                      Estimated Total
                    </span>
                    <span className="font-serif text-2xl font-bold text-forest-900">
                      {formatMoney(totalUgx, currency, settings.usdRate)}
                    </span>
                  </div>
                </div>

                {/* Payment Method */}
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-stone-500">
                    Payment Option
                  </label>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {[
                      { id: 'Pay at Hotel', label: 'Pay at Hotel', sub: 'Hold reservation', icon: Building2 },
                      { id: 'MTN Mobile Money', label: 'MTN MoMo', sub: `Code: ${settings.mtnMerchantCode}`, icon: Smartphone },
                      { id: 'Airtel Money', label: 'Airtel Money', sub: `Code: ${settings.airtelMerchantCode}`, icon: Smartphone },
                    ].map((opt) => {
                      const Icon = opt.icon;
                      const active = paymentMethod === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setPaymentMethod(
                              opt.id as 'Pay at Hotel' | 'MTN Mobile Money' | 'Airtel Money'
                            )
                          }
                          className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${
                            active
                              ? 'border-forest-900 bg-forest-50 ring-1 ring-forest-900'
                              : 'border-stone-200 bg-white hover:border-stone-300'
                          }`}
                        >
                          <Icon
                            className={`h-4 w-4 ${
                              opt.id === 'MTN Mobile Money'
                                ? 'text-amber-500'
                                : opt.id === 'Airtel Money'
                                  ? 'text-red-500'
                                  : 'text-forest-900'
                            }`}
                          />
                          <span className="mt-1.5 text-xs font-bold text-forest-900">{opt.label}</span>
                          <span className="text-[11px] text-stone-500">{opt.sub}</span>
                        </button>
                      );
                    })}
                  </div>

                  {paymentMethod !== 'Pay at Hotel' && (
                    <div className="mt-3 rounded-xl border border-stone-200 bg-cream-50 p-4 text-xs text-stone-700">
                      <p className="font-bold text-forest-900">
                        {paymentMethod === 'MTN Mobile Money'
                          ? `Dial *165*3# → Pay Merchant Code: ${settings.mtnMerchantCode}`
                          : `Dial *185*9# → Pay Merchant Code: ${settings.airtelMerchantCode}`}
                      </p>
                      <p className="mt-1 text-stone-600">
                        Amount: <strong>{formatMoney(totalUgx, 'UGX', settings.usdRate)}</strong>. After sending, enter your Transaction ID below for instant admin verification.
                      </p>
                      <input
                        type="text"
                        required
                        value={transactionId}
                        onChange={(e) => setTransactionId(e.target.value)}
                        placeholder="Enter Mobile Money Transaction ID"
                        className="mt-3 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-forest-700"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-stone-500">
                    Special Requests (optional)
                  </label>
                  <textarea
                    rows={2}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="Late check-in, extra pillow, airport/town pickup..."
                    className="w-full rounded-xl border border-stone-200 bg-cream-50 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-forest-900 px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-forest-800 disabled:opacity-60"
                >
                  {submitting ? 'Confirming Reservation...' : 'Confirm Reservation'}
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
