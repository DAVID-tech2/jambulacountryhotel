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

interface ChatPhoto {
  url: string;
  title: string;
}

interface ChatMsg {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  photos?: ChatPhoto[];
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
    text: "I'm here to help you with our swimming pool, restaurant, events, upcoming rooms, photos, and anything about your visit to Jinja.",
  },
  { id: 'w-3', role: 'assistant', text: 'How can I help you today?' },
];

export const AIReceptionistWidget: React.FC<AIReceptionistWidgetProps> = ({
  open,
  onClose,
  onOpenBooking,
}) => {
  const { settings, rooms, menu, events, gallery, knowledgeBase, addMessage } = useData();
  const [messages, setMessages] = useState<ChatMsg[]>(INITIAL_WELCOME);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [showMorePills, setShowMorePills] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [lastProvider, setLastProvider] = useState<string | null>(null);
  const [lightboxPhoto, setLightboxPhoto] = useState<ChatPhoto | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
    }
  }, [messages, loading, open]);

  const wantsPhotos = (text: string): boolean => {
    return /\b(photo|photos|pic|pics|picture|pictures|image|images|gallery|show me)\b/i.test(text);
  };

  // Conversational, smart local fallback matching the EXACT question asked
  const generateLocalGroundedReply = (query: string): string => {
    const q = query.toLowerCase().replace(/[^a-z0-9\s']/g, '').trim();

    if (/\b(how a u|how are u|how are you|how r u|howre you|hw r u|how is it going|how u doing|how you doing|hows it going)\b/.test(q)) {
      return `I'm doing really well, thank you for asking! It's a lovely day here in Jinja. How are you doing today, and how can I help you?`;
    }
    if (/^(yo+|yoo+|hey+|heyy+|hi+|hello+|hlo|sup|wassup|whatsup|good morning|good afternoon|good evening|greetings)\b/.test(q)) {
      return `Hey there! Warm welcome to ${settings.hotelName}. How are you doing today? Feel free to chat with me or ask anything about our pool, restaurant, events, or Jinja!`;
    }
    if (/\b(am good|im good|i am good|am fine|im fine|i am fine|doing great|doing well|great|good)\b/.test(q) && q.split(' ').length <= 5) {
      return `Glad to hear you're doing well! Anything special you're planning today — maybe a relaxing swim, a good meal, or an event in Jinja?`;
    }
    if (/\b(thank you|thanks|thx|appreciate|webale)\b/.test(q)) {
      return `You're very welcome! Anytime you need help, I'm right here. You can also reach reception on ${settings.phonePrimary}.`;
    }
    if (/\b(who are you|your name|what is your name|are you ai|are you a robot|what can you do)\b/.test(q)) {
      return `I'm the ${settings.hotelName} Receptionist! Think of me as your friendly front-desk guide — ask me about our restaurant menu, swimming pool, events, upcoming rooms, photos, or directions in Jinja.`;
    }
    if (/\b(bye|goodbye|see you|good night|later)\b/.test(q)) {
      return `Take care and have a wonderful time! We hope to welcome you to ${settings.hotelName} soon.`;
    }
    if (wantsPhotos(q)) {
      return `Here are some real photos from ${settings.hotelName}! Tap any photo to view it full-size.`;
    }
    if (q.includes('rate') || q.includes('price') || q.includes('room') || q.includes('cost') || q.includes('stay')) {
      const list = rooms
        .map((r) => `• ${r.name}: Coming Soon (expected ${formatMoney(r.priceUgx, 'UGX')} / night)`)
        .join('\n');
      return `Our new accommodation building is finishing up and opening very soon!\n${list}\n\nMeanwhile, our Swimming Pool, Restaurant, Gardens & Events are OPEN NOW.`;
    }
    if (q.includes('location') || q.includes('where') || q.includes('direction') || q.includes('map')) {
      return `We are located in ${settings.address} — about 15–25 min from the Source of the Nile, 30–40 min from Bujagali & rafting, and 50–60 min from Itanda Falls. Call ${settings.phonePrimary} for directions!`;
    }
    if (q.includes('dining') || q.includes('food') || q.includes('menu') || q.includes('breakfast') || q.includes('eat') || q.includes('lunch') || q.includes('dinner')) {
      const items = menu
        .slice(0, 5)
        .map((m) => `• ${m.name} — ${formatMoney(m.priceUgx, 'UGX')}`)
        .join('\n');
      return `Our restaurant is open daily (6:30 AM – 10:30 PM)! A few guest favorites:\n${items}`;
    }
    if (q.includes('event') || q.includes('wedding') || q.includes('conference') || q.includes('meeting') || q.includes('party')) {
      const evts = events.map((e) => `• ${e.title} (${e.capacity})`).join('\n');
      return `We host events right by our pool and gardens:\n${evts}\n\nCall ${settings.phonePrimary} for a custom quote!`;
    }
    if (q.includes('contact') || q.includes('phone') || q.includes('call') || q.includes('email') || q.includes('whatsapp')) {
      return `You can reach ${settings.hotelName} anytime:\n• Tel: ${settings.phonePrimary} | ${settings.phoneSecondary}\n• Email: ${settings.email}\n• Location: ${settings.address}`;
    }
    if (q.includes('pool') || q.includes('swim')) {
      return `Yes! Our large main swimming pool and kids pool are open daily surrounded by lush green gardens. Come relax anytime!`;
    }
    const kbHit = knowledgeBase.find(
      (k) =>
        q.includes(k.topic.toLowerCase()) ||
        k.question.toLowerCase().split(' ').some((w) => w.length > 4 && q.includes(w))
    );
    if (kbHit) return kbHit.answer;

    return `I hear you! Could you tell me a bit more about what you'd like to know? I can help with photos, restaurant menu, swimming pool, events, directions in Jinja, or our upcoming rooms.`;
  };

  const sendMessage = async (textOverride?: string) => {
    const content = (textOverride ?? input).trim();
    if (!content || loading) return;

    const userMsg: ChatMsg = { id: `u-${Date.now()}`, role: 'user', text: content };
    setMessages((prev) => [...prev, userMsg]);
    if (!textOverride) setInput('');
    setLoading(true);

    // Quick shortcut: Photos displays real gallery photos right inside the chat window!
    if (wantsPhotos(content)) {
      const photosToShow: ChatPhoto[] = gallery
        .slice(0, 6)
        .map((g) => ({ url: g.image, title: g.title }));
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text: `Here are real photos from ${settings.hotelName} — tap any photo to view it bigger!`,
            photos: photosToShow,
          },
        ]);
        setLoading(false);
      }, 220);
      return;
    }

    if (content.toLowerCase() === 'book a room') {
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text: 'Opening our booking & reservation form now!',
          },
        ]);
        setLoading(false);
        onOpenBooking();
      }, 220);
      return;
    }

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
      const timeout = setTimeout(() => controller.abort(), 30000);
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
        // If backend fell back locally, use our richer client matcher for casual greetings
        const replyText =
          data.provider === 'local-fallback'
            ? generateLocalGroundedReply(content)
            : data.reply;
        setMessages((prev) => [
          ...prev,
          { id: `a-${Date.now()}`, role: 'assistant', text: replyText },
        ]);
      } else {
        throw new Error('Backend unavailable');
      }
    } catch {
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
    <>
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
            {/* Header (#052e23) */}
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
                      : 'Online · Reception Assistant'}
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
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed shadow-sm ${
                      msg.role === 'user'
                        ? 'rounded-br-sm bg-[#052e23] text-white'
                        : 'rounded-bl-sm bg-white text-stone-800'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {/* In-Chat Gallery Photos */}
                  {msg.photos && msg.photos.length > 0 && (
                    <div className="mt-2 grid w-[92%] grid-cols-2 gap-2">
                      {msg.photos.map((photo, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setLightboxPhoto(photo)}
                          className="group overflow-hidden rounded-xl border border-stone-200 bg-white text-left shadow-sm transition hover:border-gold-400"
                        >
                          <img
                            src={photo.url}
                            alt={photo.title}
                            className="h-24 w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                          <p className="truncate px-2 py-1 text-[10px] font-semibold text-forest-900">
                            {photo.title}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}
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

      {/* Photo Lightbox from inside AI Chat */}
      <AnimatePresence>
        {lightboxPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxPhoto(null)}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          >
            <button
              type="button"
              onClick={() => setLightboxPhoto(null)}
              className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              aria-label="Close photo"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="max-w-3xl text-center" onClick={(e) => e.stopPropagation()}>
              <img
                src={lightboxPhoto.url}
                alt={lightboxPhoto.title}
                className="max-h-[80vh] w-auto rounded-2xl object-contain shadow-2xl"
              />
              <p className="mt-3 font-serif text-xl font-bold text-white">{lightboxPhoto.title}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
