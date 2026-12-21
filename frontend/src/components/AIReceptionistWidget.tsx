import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send,
  X,
  Maximize2,
  Minimize2,
  MoreVertical,
  ChevronUp,
  ChevronDown,
  MessageSquareText,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { formatMoney } from '../lib/utils';

interface ChatMsg {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface AIReceptionistWidgetProps {
  open: boolean;
  onClose: () => void;
  onOpenBooking: () => void;
}

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'https://jambulacountryhotel.onrender.com';

const INITIAL_WELCOME: ChatMsg[] = [
  { id: 'w-1', role: 'assistant', text: "Hi! I'm your Jambula Receptionist." },
  {
    id: 'w-2',
    role: 'assistant',
    text: "I'm here to help you with room rates, availability, bookings, dining, events, and any questions about your stay in Jinja.",
  },
  { id: 'w-3', role: 'assistant', text: 'How can I help?' },
];

export const AIReceptionistWidget: React.FC<AIReceptionistWidgetProps> = ({
  open,
  onClose,
  onOpenBooking,
}) => {
  const { settings, rooms, menu, events, knowledgeBase, addMessage } = useData();
  const [messages, setMessages] = useState<ChatMsg[]>(INITIAL_WELCOME);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [showMorePills, setShowMorePills] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [lastProvider, setLastProvider] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
    }
  }, [messages, loading, open]);

  // Grounded conversational fallback using live CMS/Firestore state
  const generateLocalGroundedReply = (query: string): string => {
    const q = query.toLowerCase().trim();
    if (/\b(how are you|how r u|how're you|how are u|how is it going|how do you do)\b/.test(q)) {
      return `I'm doing wonderfully, thank you for asking! It's always a pleasure chatting with our guests. How are you doing today, and how can I help make your time in Jinja special?`;
    }
    if (/^(hi|hello|hey|good morning|good afternoon|good evening|greetings)\b/.test(q)) {
      return `Hello and a warm welcome to ${settings.hotelName}! I'm right here to help — feel free to ask about our swimming pool, restaurant, events, upcoming rooms, or things to explore in Jinja.`;
    }
    if (/\b(thank you|thanks|appreciate)\b/.test(q)) {
      return `You're very welcome! Always happy to help. You can also reach our reception desk anytime on ${settings.phonePrimary} or ${settings.phoneSecondary}.`;
    }
    if (/\b(who are you|your name|what can you do)\b/.test(q)) {
      return `I'm your ${settings.hotelName} Receptionist — here to answer questions naturally about our dining, swimming pool, gardens, events, upcoming rooms, and local tips for Jinja!`;
    }
    if (/\b(bye|goodbye|see you|later)\b/.test(q)) {
      return `Take care and have a wonderful day! We hope to welcome you soon at ${settings.hotelName}.`;
    }
    if (q.includes('rate') || q.includes('price') || q.includes('room') || q.includes('cost')) {
      const list = rooms
        .map((r) => `• ${r.name}: Coming Soon (expected ${formatMoney(r.priceUgx, 'UGX')} / night)`)
        .join('\n');
      return `Our new accommodation building at ${settings.hotelName} is completing final finishing touches and opening very soon!\n${list}\n\nMeanwhile, our Swimming Pool, Restaurant, Gardens & Events are OPEN NOW. Scroll to Rooms & Suites to join the priority waitlist!`;
    }
    if (q.includes('photo') || q.includes('picture') || q.includes('pool') || q.includes('gallery')) {
      return `You can explore our crystal-blue swimming pool, kids pool, lush gardens, and rooms in the Gallery section! In-house guests enjoy complimentary pool access.`;
    }
    if (q.includes('location') || q.includes('where') || q.includes('direction') || q.includes('map')) {
      return `We are located in ${settings.address} — just minutes from the Source of the Nile, Bujagali, and White Water Rafting. Call ${settings.phonePrimary} or ${settings.phoneSecondary} for directions!`;
    }
    if (q.includes('dining') || q.includes('food') || q.includes('menu') || q.includes('breakfast')) {
      const items = menu
        .slice(0, 4)
        .map((m) => `• ${m.name} — ${formatMoney(m.priceUgx, 'UGX')}`)
        .join('\n');
      return `Our restaurant serves fresh Ugandan & continental dishes daily (6:30 AM – 10:30 PM):\n${items}`;
    }
    if (q.includes('event') || q.includes('wedding') || q.includes('conference')) {
      const evts = events.map((e) => `• ${e.title} (${e.capacity})`).join('\n');
      return `We host memorable events at ${settings.hotelName}:\n${evts}\n\nCall ${settings.phonePrimary} for a custom quote!`;
    }
    if (q.includes('contact') || q.includes('phone') || q.includes('call') || q.includes('email')) {
      return `Reach ${settings.hotelName} anytime:\n• Tel: ${settings.phonePrimary} | ${settings.phoneSecondary}\n• Email: ${settings.email}\n• Location: ${settings.address}`;
    }
    if (q.includes('book') || q.includes('reserve')) {
      return `I’d be happy to help you book! Click "Book Now" or share your preferred check-in/out dates and phone number right here and our team will follow up.`;
    }
    const kbHit = knowledgeBase.find(
      (k) =>
        q.includes(k.topic.toLowerCase()) ||
        k.question.toLowerCase().split(' ').some((w) => w.length > 4 && q.includes(w))
    );
    if (kbHit) return kbHit.answer;

    return `Welcome to ${settings.hotelName}! Check-in is ${settings.checkInTime} and check-out is ${settings.checkOutTime}. Feel free to ask about rates, dining, events, or call ${settings.phonePrimary} / ${settings.phoneSecondary}.`;
  };

  const sendMessage = async (textOverride?: string) => {
    const content = (textOverride ?? input).trim();
    if (!content || loading) return;

    const userMsg: ChatMsg = { id: `u-${Date.now()}`, role: 'user', text: content };
    setMessages((prev) => [...prev, userMsg]);
    if (!textOverride) setInput('');
    setLoading(true);

    // Quick navigation shortcuts for UX
    if (content.toLowerCase() === 'book a room') {
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text: "Opening our reservation form for you now! You can pay at the hotel or via MTN MoMo / Airtel Money.",
          },
        ]);
        setLoading(false);
        onOpenBooking();
      }, 300);
      return;
    }

    // Smart client lead capture if guest shares a Ugandan phone number in chat
    const phoneMatch = content.match(/(?:\+?256|0)\s*7\d{2}[\s-]?\d{3}[\s-]?\d{3}/);
    if (phoneMatch) {
      addMessage({
        type: 'ai_lead',
        name: 'AI Receptionist Guest',
        phone: phoneMatch[0],
        email: '',
        details: content,
      }).catch(() => {});
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 35000);
      const res = await fetch(`${API_BASE}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: content,
          history: messages.slice(-12).map((m) => ({ role: m.role, content: m.text })),
        }),
      });
      clearTimeout(timeout);
      if (res.ok) {
        const data = await res.json();
        setLastProvider(data.provider || 'live');
        setMessages((prev) => [
          ...prev,
          { id: `a-${Date.now()}`, role: 'assistant', text: data.reply },
        ]);
      } else {
        throw new Error('Backend unavailable');
      }
    } catch {
      // Seamless local grounded fallback
      setLastProvider('offline-fallback');
      const reply = generateLocalGroundedReply(content);
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: 'assistant', text: reply }]);
    } finally {
      setLoading(false);
    }
  };

  const resetChat = () => {
    setMessages(INITIAL_WELCOME);
    setMenuOpen(false);
  };

  const primaryPills = ['Rates', 'Photos', 'Location'];
  const extraPills = ['Book a Room', 'Dining', 'Events', 'Contact'];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ duration: 0.22 }}
          className={`fixed z-50 flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl transition-all ${
            expanded
              ? 'inset-3 sm:inset-8 md:inset-y-8 md:left-auto md:right-8 md:w-[560px]'
              : 'bottom-24 right-4 h-[540px] max-h-[calc(100svh-7.5rem)] w-[calc(100vw-2rem)] sm:right-6 sm:w-[380px]'
          }`}
          role="dialog"
          aria-label="Jambula Receptionist Chat"
        >
          {/* Deep dark-green header (#052e23) matching reference */}
          <div className="relative flex items-center justify-between bg-[#052e23] px-4 py-3.5 text-white">
            <div className="flex items-center gap-3">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-full border-2 border-gold-300 bg-forest-800 text-gold-200 shadow-inner">
                <MessageSquareText className="h-5 w-5" />
                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[#052e23] bg-emerald-400" />
              </div>
              <div className="leading-tight">
                <h3 className="font-sans text-sm font-bold tracking-wide text-white">
                  Jambula Receptionist
                </h3>
                <p className="text-[11px] text-emerald-200/90">
                  {lastProvider === 'gemini' || lastProvider === 'groq'
                    ? `Online · Live AI (${lastProvider})`
                    : 'Online · Live Hotel Assistant'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-white/85 hover:bg-white/15 hover:text-white"
                aria-label="Chat options"
              >
                <MoreVertical className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-white/85 hover:bg-white/15 hover:text-white"
                aria-label={expanded ? 'Exit fullscreen' : 'Expand chat'}
              >
                {expanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-full text-white/85 hover:bg-white/15 hover:text-white"
                aria-label="Close chat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {menuOpen && (
              <div className="absolute right-12 top-12 z-20 w-44 overflow-hidden rounded-xl border border-stone-200 bg-white py-1 text-xs font-semibold text-stone-700 shadow-lg">
                <button
                  type="button"
                  onClick={resetChat}
                  className="block w-full px-4 py-2 text-left hover:bg-cream-50"
                >
                  Restart Conversation
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenBooking();
                  }}
                  className="block w-full px-4 py-2 text-left hover:bg-cream-50"
                >
                  Open Booking Form
                </button>
              </div>
            )}
          </div>

          {/* Chat Area (#f0f4f8) */}
          <div className="flex-1 space-y-2.5 overflow-y-auto bg-[#f0f4f8] p-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed shadow-sm ${
                    msg.role === 'user'
                      ? 'rounded-br-sm bg-[#052e23] text-white'
                      : 'rounded-bl-sm bg-white text-stone-800'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm bg-white px-4 py-3 shadow-sm">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-forest-700" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-forest-700 [animation-delay:0.15s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-forest-700 [animation-delay:0.3s]" />
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick-Reply Pill Bar */}
          <div className="border-t border-stone-200/80 bg-[#f0f4f8] px-3 py-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {primaryPills.map((pill) => (
                <button
                  key={pill}
                  type="button"
                  onClick={() => sendMessage(pill)}
                  className="rounded-full border border-forest-800/20 bg-white px-3 py-1 text-[11px] font-semibold text-[#052e23] shadow-sm transition hover:bg-[#052e23] hover:text-white"
                >
                  {pill}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setShowMorePills((v) => !v)}
                className="inline-flex items-center gap-0.5 rounded-full border border-stone-300 bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-stone-600 hover:bg-white"
              >
                {showMorePills ? (
                  <>
                    <ChevronDown className="h-3 w-3" /> less
                  </>
                ) : (
                  <>
                    <ChevronUp className="h-3 w-3" /> more
                  </>
                )}
              </button>
            </div>
            {showMorePills && (
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {extraPills.map((pill) => (
                  <button
                    key={pill}
                    type="button"
                    onClick={() => sendMessage(pill)}
                    className="rounded-full border border-forest-800/20 bg-white px-3 py-1 text-[11px] font-semibold text-[#052e23] shadow-sm transition hover:bg-[#052e23] hover:text-white"
                  >
                    {pill}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Bottom Message Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2 border-t border-stone-200 bg-white px-3 py-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 bg-transparent px-2 py-1.5 text-sm text-stone-800 placeholder-stone-400 outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send message"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#052e23] text-white transition hover:bg-forest-800 disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
