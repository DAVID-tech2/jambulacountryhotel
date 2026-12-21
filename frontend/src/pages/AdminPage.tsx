import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarCheck,
  Settings,
  BedDouble,
  UtensilsCrossed,
  Image as ImageIcon,
  MessageSquareHeart,
  Bot,
  Mail,
  LogOut,
  ArrowLeft,
  Phone,
  MessageCircle,
  Plus,
  Trash2,
  Upload,
  Check,
  EyeOff,
  Search,
  CheckCircle2,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { BrandLogo } from '../components/BrandLogo';
import {
  buildWhatsAppUrl,
  formatMoney,
  sanitizePhoneForLink,
  uploadImageToImageKit,
} from '../lib/utils';
import type {
  BookingStatus,
  GalleryItem,
  KnowledgeEntry,
  MenuItem,
  Room,
} from '../types';

type Tab =
  | 'dashboard'
  | 'bookings'
  | 'content'
  | 'rooms'
  | 'menu'
  | 'gallery'
  | 'reviews'
  | 'ai'
  | 'messages';

const STATUS_OPTIONS: BookingStatus[] = [
  'Pending',
  'Confirmed',
  'Checked-In',
  'Completed',
  'Cancelled',
];

const STATUS_COLORS: Record<BookingStatus, string> = {
  Pending: 'bg-amber-100 text-amber-800',
  Confirmed: 'bg-emerald-100 text-emerald-800',
  'Checked-In': 'bg-sky-100 text-sky-800',
  Completed: 'bg-stone-200 text-stone-700',
  Cancelled: 'bg-red-100 text-red-700',
};

const AdminLoginView: React.FC = () => {
  const { login, isDemoMode } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setError((err as Error).message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-forest-950 via-[#073a2c] to-forest-900 px-4 py-12">
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-gold-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-emerald-400/15 blur-3xl" />
      <div className="relative w-full max-w-md rounded-3xl border border-white/25 bg-white/90 p-8 shadow-2xl backdrop-blur-xl">
        <div className="flex flex-col items-center text-center">
          <BrandLogo />
          <h1 className="mt-5 font-serif text-3xl font-bold text-forest-900">
            Admin CMS Login
          </h1>
          <p className="mt-1 text-xs text-stone-500">
            Manage rooms, bookings, menu, content & AI Receptionist knowledge.
          </p>
        </div>

        {isDemoMode && (
          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <strong>Preview Mode:</strong> Firebase keys are not configured yet. Sign in with any email & 4+ character password to explore the full Admin CMS.
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-stone-500">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter admin email"
              autoComplete="off"
              className="w-full rounded-xl border border-stone-200 bg-cream-50 px-4 py-2.5 text-sm outline-none focus:border-forest-700"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-stone-500">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isDemoMode ? 'Any 4+ chars (e.g. demo)' : 'Enter password'}
              className="w-full rounded-xl border border-stone-200 bg-cream-50 px-4 py-2.5 text-sm outline-none focus:border-forest-700"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-forest-900 px-6 py-3 text-sm font-bold text-white transition hover:bg-forest-800 disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign In to Dashboard'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-forest-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Website
          </Link>
        </div>
      </div>
    </div>
  );
};

export const AdminPage: React.FC = () => {
  const { user, loading, logout, isDemoMode } = useAuth();
  const data = useData();
  const [tab, setTab] = useState<Tab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState('');

  // Bookings filter state
  const [bookingSearch, setBookingSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<BookingStatus | 'All'>('All');

  // Content editor state
  const [settingsDraft, setSettingsDraft] = useState(data.settings);

  // Room form state
  const [roomDraft, setRoomDraft] = useState<Partial<Room>>({
    name: '',
    category: 'Standard',
    priceUgx: 200000,
    maxGuests: 2,
    bedType: 'Queen Bed',
    sizeSqm: 30,
    available: true,
    description: '',
    amenities: ['Free Wi-Fi', 'Breakfast Included'],
    images: [],
  });
  const [amenitiesInput, setAmenitiesInput] = useState('Free Wi-Fi, Breakfast Included, Hot Shower');
  const [roomImageUrl, setRoomImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  // Menu form state
  const [menuDraft, setMenuDraft] = useState<Partial<MenuItem>>({
    name: '',
    category: 'Main Dishes',
    priceUgx: 35000,
    description: '',
    image: '',
  });

  // Gallery form state
  const [galleryTitle, setGalleryTitle] = useState('');
  const [galleryCat, setGalleryCat] = useState<GalleryItem['category']>('Grounds');
  const [galleryUrl, setGalleryUrl] = useState('');

  // Knowledge base form state
  const [kbTopic, setKbTopic] = useState('');
  const [kbQuestion, setKbQuestion] = useState('');
  const [kbAnswer, setKbAnswer] = useState('');

  // Live AI Health & Test Console state
  const API_BASE =
    import.meta.env.VITE_API_BASE_URL || 'https://jambulacountryhotel.onrender.com';
  const [healthStatus, setHealthStatus] = useState<{
    status?: string;
    firebaseConnected?: boolean;
    imageKitConfigured?: boolean;
    aiProviders?: { gemini?: boolean; groq?: boolean };
  } | null>(null);
  const [healthChecking, setHealthChecking] = useState(false);
  const [aiTestPrompt, setAiTestPrompt] = useState('What meals do you serve at Jambula?');
  const [aiTestReply, setAiTestReply] = useState<{ text: string; provider: string } | null>(null);
  const [aiTesting, setAiTesting] = useState(false);

  const checkBackendHealth = async () => {
    setHealthChecking(true);
    try {
      const res = await fetch(`${API_BASE}/health`);
      if (res.ok) {
        const json = await res.json();
        setHealthStatus(json);
        notify('Backend & AI systems checked!');
      } else {
        notify('Could not reach backend health endpoint.');
      }
    } catch {
      notify('Backend is waking up — try again in a few seconds.');
    } finally {
      setHealthChecking(false);
    }
  };

  const runAiTest = async () => {
    if (!aiTestPrompt.trim()) return;
    setAiTesting(true);
    setAiTestReply(null);
    try {
      const res = await fetch(`${API_BASE}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: aiTestPrompt, history: [] }),
      });
      if (res.ok) {
        const json = await res.json();
        setAiTestReply({ text: json.reply, provider: json.provider || 'live-ai' });
      } else {
        setAiTestReply({ text: 'Backend returned an error. Check Render logs.', provider: 'error' });
      }
    } catch {
      setAiTestReply({ text: 'Could not reach Render API right now.', provider: 'offline' });
    } finally {
      setAiTesting(false);
    }
  };

  const exportBookingsCsv = () => {
    const header = ['Reference', 'Guest', 'Phone', 'Email', 'Room', 'CheckIn', 'CheckOut', 'Nights', 'Guests', 'TotalUGX', 'PaymentMethod', 'TxnID', 'Status'];
    const rows = data.bookings.map((b) => [
      b.referenceCode,
      `"${b.guestName.replace(/"/g, '""')}"`,
      b.guestPhone,
      b.guestEmail,
      `"${b.roomName.replace(/"/g, '""')}"`,
      b.checkIn,
      b.checkOut,
      b.nights,
      b.guests,
      b.totalUgx,
      b.paymentMethod,
      b.transactionId || '',
      b.status,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jambula-bookings-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Bookings CSV exported!');
  };

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream-50 text-forest-900">
        Loading Admin Portal...
      </div>
    );
  }

  if (!user) return <AdminLoginView />;

  const totalRevenueUgx = data.bookings
    .filter((b) => b.status !== 'Cancelled')
    .reduce((sum, b) => sum + b.totalUgx, 0);
  const pendingBookings = data.bookings.filter((b) => b.status === 'Pending').length;
  const unreadMessages = data.messages.filter((m) => !m.read).length;

  const filteredBookings = data.bookings.filter((b) => {
    const matchesStatus = statusFilter === 'All' || b.status === statusFilter;
    const q = bookingSearch.toLowerCase();
    const matchesQuery =
      !q ||
      b.referenceCode.toLowerCase().includes(q) ||
      b.guestName.toLowerCase().includes(q) ||
      b.guestPhone.toLowerCase().includes(q) ||
      (b.transactionId || '').toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const handleImageUpload = async (file: File, onUrl: (url: string) => void) => {
    setUploading(true);
    try {
      const url = await uploadImageToImageKit(file);
      onUrl(url);
      notify('Image uploaded to ImageKit!');
    } catch (err) {
      notify((err as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const navItems: Array<{ id: Tab; label: string; icon: React.ElementType; badge?: number }> = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'bookings', label: 'Bookings', icon: CalendarCheck, badge: pendingBookings },
    { id: 'messages', label: 'Inquiries & Leads', icon: Mail, badge: unreadMessages },
    { id: 'content', label: 'Site Content (CMS)', icon: Settings },
    { id: 'rooms', label: 'Rooms Manager', icon: BedDouble },
    { id: 'menu', label: 'Dining & Menu', icon: UtensilsCrossed },
    { id: 'gallery', label: 'Gallery Manager', icon: ImageIcon },
    { id: 'reviews', label: 'Testimonials', icon: MessageSquareHeart },
    { id: 'ai', label: 'AI Knowledge Base', icon: Bot },
  ];

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-cream-100 via-emerald-50/40 to-stone-100">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-white/10 bg-forest-950/95 text-cream-100 backdrop-blur-xl transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <BrandLogo light compact />
          <div className="mr-auto ml-2.5 leading-tight">
            <span className="block font-serif text-lg font-bold text-white">Jambula CMS</span>
            <span className="block text-[10px] uppercase tracking-widest text-gold-300">
              {isDemoMode ? 'Preview Mode' : 'Live Firebase'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-white/70 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  if (item.id === 'content') setSettingsDraft(data.settings);
                  setSidebarOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'bg-gold-500 text-forest-950 font-bold shadow-sm'
                    : 'text-cream-100/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4" />
                  {item.label}
                </span>
                {item.badge ? (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      active ? 'bg-forest-950 text-gold-300' : 'bg-gold-500 text-forest-950'
                    }`}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-white/10 p-4 text-xs">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-cream-100/80 hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            View Live Website
          </Link>
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-red-300 hover:bg-red-500/15"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/60 bg-white/75 px-4 py-3 shadow-sm backdrop-blur-xl sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-stone-200 p-2 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="font-serif text-2xl font-bold text-forest-900">
              {navItems.find((n) => n.id === tab)?.label}
            </h1>
          </div>
          <span className="hidden text-xs font-medium text-stone-500 sm:block">
            Signed in as <strong>{user.email}</strong>
          </span>
        </header>

        {toast && (
          <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-forest-900 px-4 py-3 text-xs font-semibold text-white shadow-xl">
            <CheckCircle2 className="h-4 w-4 text-gold-400" />
            {toast}
          </div>
        )}

        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
          {/* 1. DASHBOARD OVERVIEW */}
          {tab === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { label: 'Total Bookings', value: data.bookings.length, sub: `${pendingBookings} pending` },
                  { label: 'Revenue Estimate', value: formatMoney(totalRevenueUgx, 'UGX'), sub: `~${formatMoney(totalRevenueUgx, 'USD', data.settings.usdRate)}` },
                  { label: 'Unread Messages', value: unreadMessages, sub: `${data.messages.length} total inquiries` },
                  { label: 'Active Rooms', value: data.rooms.length, sub: `${data.rooms.filter((r) => r.available).length} available` },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-2xl border border-white/70 bg-white/80 p-5 shadow-card backdrop-blur-md transition hover:-translate-y-0.5 hover:shadow-luxury"
                  >
                    <p className="text-xs font-bold uppercase tracking-wider text-stone-400">
                      {kpi.label}
                    </p>
                    <p className="mt-2 font-serif text-3xl font-bold text-forest-900">{kpi.value}</p>
                    <p className="mt-1 text-xs text-stone-500">{kpi.sub}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl font-bold text-forest-900">
                    Recent Bookings
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTab('bookings')}
                    className="text-xs font-bold text-forest-800 hover:underline"
                  >
                    Manage All →
                  </button>
                </div>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[640px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-stone-200 text-xs uppercase tracking-wider text-stone-400">
                        <th className="py-2.5">Ref</th>
                        <th className="py-2.5">Guest</th>
                        <th className="py-2.5">Room</th>
                        <th className="py-2.5">Check-In</th>
                        <th className="py-2.5">Total</th>
                        <th className="py-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {data.bookings.slice(0, 5).map((b) => (
                        <tr key={b.id}>
                          <td className="py-3 font-mono text-xs font-bold">{b.referenceCode}</td>
                          <td className="py-3 font-medium">{b.guestName}</td>
                          <td className="py-3 text-stone-600">{b.roomName}</td>
                          <td className="py-3 text-stone-600">{b.checkIn}</td>
                          <td className="py-3 font-semibold">{formatMoney(b.totalUgx, 'UGX')}</td>
                          <td className="py-3">
                            <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${STATUS_COLORS[b.status]}`}>
                              {b.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 2. BOOKINGS MANAGER */}
          {tab === 'bookings' && (
            <div className="space-y-4">
              <div className="flex flex-col gap-3 rounded-2xl border border-white/70 bg-white/80 p-4 shadow-card backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input
                    type="text"
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                    placeholder="Search ref, guest, phone, MoMo ID..."
                    className="w-full rounded-xl border border-stone-200 bg-white/90 py-2 pl-9 pr-3 text-sm outline-none focus:border-forest-700"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['All', ...STATUS_OPTIONS] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStatusFilter(s)}
                      className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                        statusFilter === s
                          ? 'bg-forest-900 text-white'
                          : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={exportBookingsCsv}
                    className="ml-1 rounded-full border border-forest-900/20 bg-forest-50 px-3 py-1 text-xs font-bold text-forest-900 hover:bg-forest-100"
                  >
                    Export CSV
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {filteredBookings.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-sm font-bold text-forest-900">
                            {b.referenceCode}
                          </span>
                          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${STATUS_COLORS[b.status]}`}>
                            {b.status}
                          </span>
                          <span className="rounded-full bg-cream-100 px-2.5 py-0.5 text-[11px] font-semibold text-stone-600">
                            {b.paymentMethod}
                          </span>
                        </div>
                        <p className="mt-2 text-base font-bold text-stone-900">
                          {b.guestName} · <span className="font-normal text-stone-600">{b.roomName}</span>
                        </p>
                        <p className="text-xs text-stone-500">
                          {b.checkIn} → {b.checkOut} ({b.nights} nights) · {b.guests} guests ·{' '}
                          <strong className="text-forest-900">{formatMoney(b.totalUgx, 'UGX')}</strong>
                        </p>
                        {b.transactionId && (
                          <p className="mt-1 text-xs font-semibold text-amber-800">
                            Mobile Money Txn ID: <span className="font-mono">{b.transactionId}</span>
                          </p>
                        )}
                        {b.specialRequests && (
                          <p className="mt-1 text-xs italic text-stone-500">
                            “{b.specialRequests}”
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={b.status}
                          onChange={(e) => {
                            data.updateBookingStatus(b.id, e.target.value as BookingStatus);
                            notify(`Updated ${b.referenceCode} to ${e.target.value}`);
                          }}
                          className="rounded-xl border border-stone-200 bg-cream-50 px-3 py-2 text-xs font-bold outline-none focus:border-forest-700"
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                        <a
                          href={`tel:${sanitizePhoneForLink(b.guestPhone)}`}
                          className="inline-flex items-center gap-1 rounded-xl border border-stone-200 px-3 py-2 text-xs font-semibold text-forest-900 hover:bg-forest-50"
                        >
                          <Phone className="h-3.5 w-3.5" /> Call
                        </a>
                        <a
                          href={buildWhatsAppUrl(
                            b.guestPhone.startsWith('0') ? `256${b.guestPhone.slice(1)}` : b.guestPhone,
                            `Hello ${b.guestName}, thank you for booking ${b.roomName} at Jambula Country Hotel (Ref: ${b.referenceCode}).`
                          )}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. INQUIRIES & LEADS */}
          {tab === 'messages' && (
            <div className="space-y-3">
              {data.messages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-2xl border p-5 shadow-sm ${
                    m.read ? 'border-stone-200 bg-white' : 'border-gold-300 bg-gold-50/40'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="rounded-full bg-forest-900 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold-200">
                        {m.type}
                      </span>
                      <h3 className="mt-2 text-base font-bold text-stone-900">{m.name}</h3>
                      <p className="text-xs text-stone-500">
                        {m.phone && `Tel: ${m.phone}`} {m.email && `· ${m.email}`}
                      </p>
                      <p className="mt-2 text-sm text-stone-700">{m.details}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => data.markMessageRead(m.id, !m.read)}
                      className="rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-forest-900 hover:bg-stone-50"
                    >
                      {m.read ? 'Mark Unread' : 'Mark Read'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 4. SITE CONTENT EDITOR (CMS) */}
          {tab === 'content' && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await data.updateSettings(settingsDraft);
                notify('Site content saved! AI & live site updated.');
              }}
              className="grid grid-cols-1 gap-5 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm md:grid-cols-2"
            >
              {[
                { key: 'hotelName', label: 'Hotel Name' },
                { key: 'tagline', label: 'Tagline' },
                { key: 'heroTitle', label: 'Hero Headline', full: true },
                { key: 'heroSubtitle', label: 'Hero Subheading', full: true },
                { key: 'aboutHeading', label: 'About Us Heading', full: true },
                { key: 'phonePrimary', label: 'Primary Phone' },
                { key: 'phoneSecondary', label: 'Secondary Phone' },
                { key: 'whatsappNumber', label: 'WhatsApp Number (with 256)' },
                { key: 'email', label: 'Contact Email' },
                { key: 'address', label: 'Location / Address' },
                { key: 'usdRate', label: 'USD Exchange Rate (UGX per $1)' },
                { key: 'mtnMerchantCode', label: 'MTN MoMo Merchant Code' },
                { key: 'airtelMerchantCode', label: 'Airtel Money Merchant Code' },
              ].map((field) => (
                <div key={field.key} className={field.full ? 'md:col-span-2' : ''}>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-stone-500">
                    {field.label}
                  </label>
                  <input
                    type={field.key === 'usdRate' ? 'number' : 'text'}
                    value={(settingsDraft as any)[field.key] ?? ''}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({
                        ...prev,
                        [field.key]:
                          field.key === 'usdRate' ? Number(e.target.value) : e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-stone-200 bg-cream-50 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
                  />
                </div>
              ))}
              <div className="md:col-span-2">
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-stone-500">
                  About Us Story
                </label>
                <textarea
                  rows={3}
                  value={settingsDraft.aboutBody}
                  onChange={(e) => setSettingsDraft((p) => ({ ...p, aboutBody: e.target.value }))}
                  className="w-full rounded-xl border border-stone-200 bg-cream-50 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
                />
              </div>
              <button
                type="submit"
                className="md:col-span-2 rounded-xl bg-forest-900 px-6 py-3.5 text-sm font-bold text-white hover:bg-forest-800"
              >
                Save Site Content
              </button>
            </form>
          )}

          {/* 5. ROOMS MANAGER */}
          {tab === 'rooms' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const newRoom: Room = {
                    id: roomDraft.id || `room-${Date.now()}`,
                    name: roomDraft.name || 'New Room',
                    category: (roomDraft.category as Room['category']) || 'Standard',
                    priceUgx: Number(roomDraft.priceUgx) || 200000,
                    maxGuests: Number(roomDraft.maxGuests) || 2,
                    bedType: roomDraft.bedType || 'Queen Bed',
                    sizeSqm: Number(roomDraft.sizeSqm) || 30,
                    available: roomDraft.available ?? true,
                    description: roomDraft.description || '',
                    amenities: amenitiesInput.split(',').map((s) => s.trim()).filter(Boolean),
                    images: roomImageUrl
                      ? [roomImageUrl]
                      : roomDraft.images?.length
                        ? roomDraft.images
                        : ['/images/hero-2.webp'],
                  };
                  await data.saveRoom(newRoom);
                  setRoomDraft({ name: '', category: 'Standard', priceUgx: 200000, maxGuests: 2, bedType: 'Queen Bed', sizeSqm: 30, available: true, description: '', images: [] });
                  setRoomImageUrl('');
                  notify('Room saved successfully!');
                }}
                className="grid grid-cols-1 gap-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:grid-cols-2"
              >
                <h3 className="sm:col-span-2 font-serif text-2xl font-bold text-forest-900">
                  Add or Update Room
                </h3>
                <input
                  required
                  placeholder="Room Name"
                  value={roomDraft.name || ''}
                  onChange={(e) => setRoomDraft((p) => ({ ...p, name: e.target.value }))}
                  className="rounded-xl border border-stone-200 bg-cream-50 px-3.5 py-2.5 text-sm"
                />
                <select
                  value={roomDraft.category}
                  onChange={(e) => setRoomDraft((p) => ({ ...p, category: e.target.value as Room['category'] }))}
                  className="rounded-xl border border-stone-200 bg-cream-50 px-3.5 py-2.5 text-sm"
                >
                  <option value="Standard">Standard</option>
                  <option value="Deluxe">Deluxe</option>
                  <option value="Suite">Suite</option>
                  <option value="Family">Family</option>
                </select>
                <input
                  type="number"
                  required
                  placeholder="Price in UGX"
                  value={roomDraft.priceUgx || ''}
                  onChange={(e) => setRoomDraft((p) => ({ ...p, priceUgx: Number(e.target.value) }))}
                  className="rounded-xl border border-stone-200 bg-cream-50 px-3.5 py-2.5 text-sm"
                />
                <input
                  type="number"
                  required
                  placeholder="Max Guests"
                  value={roomDraft.maxGuests || ''}
                  onChange={(e) => setRoomDraft((p) => ({ ...p, maxGuests: Number(e.target.value) }))}
                  className="rounded-xl border border-stone-200 bg-cream-50 px-3.5 py-2.5 text-sm"
                />
                <input
                  placeholder="Amenities (comma-separated)"
                  value={amenitiesInput}
                  onChange={(e) => setAmenitiesInput(e.target.value)}
                  className="sm:col-span-2 rounded-xl border border-stone-200 bg-cream-50 px-3.5 py-2.5 text-sm"
                />
                <div className="sm:col-span-2 flex flex-col gap-2 sm:flex-row">
                  <input
                    placeholder="Image URL (or upload via ImageKit)"
                    value={roomImageUrl}
                    onChange={(e) => setRoomImageUrl(e.target.value)}
                    className="flex-1 rounded-xl border border-stone-200 bg-cream-50 px-3.5 py-2.5 text-sm"
                  />
                  <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-forest-800/20 bg-forest-50 px-4 py-2.5 text-xs font-bold text-forest-900 hover:bg-forest-100">
                    <Upload className="h-4 w-4" />
                    {uploading ? 'Uploading...' : 'ImageKit Upload'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageUpload(file, setRoomImageUrl);
                      }}
                    />
                  </label>
                </div>
                <textarea
                  rows={2}
                  placeholder="Room description..."
                  value={roomDraft.description || ''}
                  onChange={(e) => setRoomDraft((p) => ({ ...p, description: e.target.value }))}
                  className="sm:col-span-2 rounded-xl border border-stone-200 bg-cream-50 px-3.5 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  className="sm:col-span-2 inline-flex items-center justify-center gap-2 rounded-xl bg-forest-900 px-6 py-3 text-sm font-bold text-white hover:bg-forest-800"
                >
                  <Plus className="h-4 w-4" /> Save Room
                </button>
              </form>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {data.rooms.map((r) => (
                  <div key={r.id} className="flex gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
                    <img src={r.images[0] || '/images/hero-2.webp'} alt={r.name} className="h-24 w-24 rounded-xl object-cover" />
                    <div className="flex flex-1 flex-col justify-between">
                      <div>
                        <h4 className="font-serif text-xl font-bold text-forest-900">{r.name}</h4>
                        <p className="text-xs font-bold text-gold-700">
                          {formatMoney(r.priceUgx, 'UGX')} / night · {r.maxGuests} guests
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setRoomDraft(r);
                            setAmenitiesInput(r.amenities.join(', '));
                            setRoomImageUrl(r.images[0] || '');
                          }}
                          className="rounded-lg bg-forest-50 px-3 py-1 text-xs font-bold text-forest-900"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => data.deleteRoom(r.id)}
                          className="rounded-lg bg-red-50 px-3 py-1 text-xs font-bold text-red-700"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. DINING & MENU MANAGER */}
          {tab === 'menu' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await data.saveMenuItem({
                    id: menuDraft.id || `menu-${Date.now()}`,
                    name: menuDraft.name || 'New Dish',
                    category: (menuDraft.category as MenuItem['category']) || 'Main Dishes',
                    priceUgx: Number(menuDraft.priceUgx) || 25000,
                    description: menuDraft.description || '',
                    image: menuDraft.image || '',
                  });
                  setMenuDraft({ name: '', category: 'Main Dishes', priceUgx: 35000, description: '', image: '' });
                  notify('Menu item saved!');
                }}
                className="grid grid-cols-1 gap-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:grid-cols-2"
              >
                <h3 className="sm:col-span-2 font-serif text-2xl font-bold text-forest-900">
                  Add Menu Item
                </h3>
                <input
                  required
                  placeholder="Dish / Drink Name"
                  value={menuDraft.name || ''}
                  onChange={(e) => setMenuDraft((p) => ({ ...p, name: e.target.value }))}
                  className="rounded-xl border border-stone-200 bg-cream-50 px-3.5 py-2.5 text-sm"
                />
                <select
                  value={menuDraft.category}
                  onChange={(e) => setMenuDraft((p) => ({ ...p, category: e.target.value as MenuItem['category'] }))}
                  className="rounded-xl border border-stone-200 bg-cream-50 px-3.5 py-2.5 text-sm"
                >
                  <option>Breakfast</option>
                  <option>Main Dishes</option>
                  <option>Grill</option>
                  <option>Drinks</option>
                </select>
                <input
                  type="number"
                  required
                  placeholder="Price (UGX)"
                  value={menuDraft.priceUgx || ''}
                  onChange={(e) => setMenuDraft((p) => ({ ...p, priceUgx: Number(e.target.value) }))}
                  className="rounded-xl border border-stone-200 bg-cream-50 px-3.5 py-2.5 text-sm"
                />
                <input
                  placeholder="Image URL (optional)"
                  value={menuDraft.image || ''}
                  onChange={(e) => setMenuDraft((p) => ({ ...p, image: e.target.value }))}
                  className="rounded-xl border border-stone-200 bg-cream-50 px-3.5 py-2.5 text-sm"
                />
                <textarea
                  rows={2}
                  placeholder="Description..."
                  value={menuDraft.description || ''}
                  onChange={(e) => setMenuDraft((p) => ({ ...p, description: e.target.value }))}
                  className="sm:col-span-2 rounded-xl border border-stone-200 bg-cream-50 px-3.5 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  className="sm:col-span-2 rounded-xl bg-forest-900 px-6 py-3 text-sm font-bold text-white hover:bg-forest-800"
                >
                  Save Menu Item
                </button>
              </form>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {data.menu.map((m) => (
                  <div key={m.id} className="flex items-center justify-between rounded-2xl border border-stone-200 bg-white p-4">
                    <div>
                      <p className="font-bold text-forest-900">{m.name}</p>
                      <p className="text-xs text-stone-500">
                        {m.category} · <strong>{formatMoney(m.priceUgx, 'UGX')}</strong>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => data.deleteMenuItem(m.id)}
                      className="rounded-lg bg-red-50 p-2 text-red-700 hover:bg-red-100"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. GALLERY MANAGER */}
          {tab === 'gallery' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!galleryUrl) return;
                  await data.addGalleryItem({
                    id: `gal-${Date.now()}`,
                    title: galleryTitle || 'Jambula Photo',
                    category: galleryCat,
                    image: galleryUrl,
                  });
                  setGalleryTitle('');
                  setGalleryUrl('');
                  notify('Photo added to gallery!');
                }}
                className="grid grid-cols-1 gap-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:grid-cols-3"
              >
                <input
                  required
                  placeholder="Photo Title"
                  value={galleryTitle}
                  onChange={(e) => setGalleryTitle(e.target.value)}
                  className="rounded-xl border border-stone-200 bg-cream-50 px-3.5 py-2.5 text-sm"
                />
                <select
                  value={galleryCat}
                  onChange={(e) => setGalleryCat(e.target.value as GalleryItem['category'])}
                  className="rounded-xl border border-stone-200 bg-cream-50 px-3.5 py-2.5 text-sm"
                >
                  <option>Grounds</option>
                  <option>Rooms</option>
                  <option>Dining</option>
                  <option>Events</option>
                </select>
                <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-forest-800/20 bg-forest-50 px-4 py-2.5 text-xs font-bold text-forest-900">
                  <Upload className="h-4 w-4" /> Upload ImageKit
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleImageUpload(f, setGalleryUrl);
                    }}
                  />
                </label>
                <input
                  required
                  placeholder="Or paste image URL..."
                  value={galleryUrl}
                  onChange={(e) => setGalleryUrl(e.target.value)}
                  className="sm:col-span-2 rounded-xl border border-stone-200 bg-cream-50 px-3.5 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-forest-900 px-6 py-2.5 text-sm font-bold text-white hover:bg-forest-800"
                >
                  Add Photo
                </button>
              </form>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {data.gallery.map((g) => (
                  <div key={g.id} className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
                    <img src={g.image} alt={g.title} className="h-36 w-full object-cover" />
                    <div className="flex items-center justify-between p-3">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-forest-900">{g.title}</p>
                        <p className="text-[10px] text-stone-400">{g.category}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => data.deleteGalleryItem(g.id)}
                        className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8. TESTIMONIALS MANAGER */}
          {tab === 'reviews' && (
            <div className="space-y-3">
              {data.testimonials.map((t) => (
                <div key={t.id} className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-forest-900">{t.guestName}</span>
                      <span className="text-xs text-stone-400">({t.origin}) · {t.rating}★</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          t.approved ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {t.approved ? 'Published' : 'Pending Approval'}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-stone-600">“{t.comment}”</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => data.updateTestimonialApproval(t.id, !t.approved)}
                      className="inline-flex items-center gap-1 rounded-xl bg-forest-50 px-3 py-1.5 text-xs font-bold text-forest-900"
                    >
                      {t.approved ? <EyeOff className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
                      {t.approved ? 'Hide' : 'Approve'}
                    </button>
                    <button
                      type="button"
                      onClick={() => data.deleteTestimonial(t.id)}
                      className="rounded-xl bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 9. AI KNOWLEDGE BASE + LIVE AI CONSOLE */}
          {tab === 'ai' && (
            <div className="space-y-6">
              {/* Live Backend & AI Health Console */}
              <div className="rounded-2xl border border-white/60 bg-gradient-to-br from-forest-950 to-forest-900 p-6 text-white shadow-luxury">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-2xl font-bold text-white">
                      Live AI System Monitor & Tester
                    </h3>
                    <p className="text-xs text-gold-200">
                      Connected to: {API_BASE}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={checkBackendHealth}
                    disabled={healthChecking}
                    className="rounded-xl bg-gold-500 px-4 py-2 text-xs font-bold text-forest-950 hover:bg-gold-400 disabled:opacity-60"
                  >
                    {healthChecking ? 'Checking...' : 'Check System Health'}
                  </button>
                </div>

                {healthStatus && (
                  <div className="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                    {[
                      { label: 'API Server', ok: healthStatus.status === 'ok' },
                      { label: 'Firebase DB', ok: Boolean(healthStatus.firebaseConnected) },
                      { label: 'ImageKit CDN', ok: Boolean(healthStatus.imageKitConfigured) },
                      { label: 'Gemini / Groq AI', ok: Boolean(healthStatus.aiProviders?.gemini || healthStatus.aiProviders?.groq) },
                    ].map((s) => (
                      <div key={s.label} className="rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm">
                        <span className="block text-cream-100/70">{s.label}</span>
                        <span className={`font-bold ${s.ok ? 'text-emerald-300' : 'text-amber-300'}`}>
                          {s.ok ? '● Connected' : '○ Check Config'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                  <input
                    value={aiTestPrompt}
                    onChange={(e) => setAiTestPrompt(e.target.value)}
                    placeholder="Ask your live AI receptionist a test question..."
                    className="flex-1 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white placeholder-cream-100/50 outline-none focus:border-gold-400"
                  />
                  <button
                    type="button"
                    onClick={runAiTest}
                    disabled={aiTesting}
                    className="rounded-xl bg-white px-5 py-2.5 text-xs font-bold text-forest-950 hover:bg-cream-100 disabled:opacity-60"
                  >
                    {aiTesting ? 'Testing AI...' : 'Test Live Reply'}
                  </button>
                </div>

                {aiTestReply && (
                  <div className="mt-4 rounded-xl border border-white/15 bg-white/10 p-4 text-sm backdrop-blur-sm">
                    <span className="mb-1 inline-block rounded-full bg-gold-500/25 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold-200">
                      Provider: {aiTestReply.provider}
                    </span>
                    <p className="whitespace-pre-line leading-relaxed text-cream-100">
                      {aiTestReply.text}
                    </p>
                  </div>
                )}
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const entry: KnowledgeEntry = {
                    id: `kb-${Date.now()}`,
                    topic: kbTopic,
                    question: kbQuestion,
                    answer: kbAnswer,
                  };
                  await data.saveKnowledgeEntry(entry);
                  setKbTopic('');
                  setKbQuestion('');
                  setKbAnswer('');
                  notify('AI knowledge entry added!');
                }}
                className="space-y-3 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
              >
                <h3 className="font-serif text-2xl font-bold text-forest-900">
                  Teach Jambula Receptionist
                </h3>
                <p className="text-xs text-stone-500">
                  Add FAQs, seasonal offers, or hotel policies. The AI immediately references these answers.
                </p>
                <input
                  required
                  placeholder="Topic (e.g. Pool Day Pass, Airport Shuttle)"
                  value={kbTopic}
                  onChange={(e) => setKbTopic(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-cream-50 px-3.5 py-2.5 text-sm"
                />
                <input
                  required
                  placeholder="Sample Question"
                  value={kbQuestion}
                  onChange={(e) => setKbQuestion(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-cream-50 px-3.5 py-2.5 text-sm"
                />
                <textarea
                  rows={3}
                  required
                  placeholder="Official Answer..."
                  value={kbAnswer}
                  onChange={(e) => setKbAnswer(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-cream-50 px-3.5 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-forest-900 px-6 py-3 text-sm font-bold text-white hover:bg-forest-800"
                >
                  Save to AI Knowledge Base
                </button>
              </form>

              <div className="space-y-3">
                {data.knowledgeBase.map((k) => (
                  <div key={k.id} className="flex items-start justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-5">
                    <div>
                      <span className="rounded-full bg-forest-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-forest-900">
                        {k.topic}
                      </span>
                      <p className="mt-2 text-sm font-bold text-stone-900">{k.question}</p>
                      <p className="mt-1 text-sm text-stone-600">{k.answer}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => data.deleteKnowledgeEntry(k.id)}
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
