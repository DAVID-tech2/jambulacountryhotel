import React, { useEffect, useState } from 'react';
import { Sparkles, ArrowUp } from 'lucide-react';
import { useData } from '../context/DataContext';
import { buildWhatsAppUrl } from '../lib/utils';
import { AIReceptionistWidget } from './AIReceptionistWidget';

interface FloatingWidgetsProps {
  onOpenBooking: () => void;
}

export const FloatingWidgets: React.FC<FloatingWidgetsProps> = ({ onOpenBooking }) => {
  const { settings } = useData();
  const [chatOpen, setChatOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 360);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Hello Jambula Country Hotel! I would like to inquire about your swimming pool, restaurant, events, or upcoming rooms.'
  );

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <AIReceptionistWidget
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        onOpenBooking={() => {
          setChatOpen(false);
          onOpenBooking();
        }}
      />

      {/* Back to Top Button (Bottom-Left) */}
      {showTop && (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Back to top"
          title="Back to top"
          className="fixed bottom-5 left-4 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-gold-400/60 bg-[#052e23]/95 text-gold-200 shadow-xl backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-[#052e23] active:scale-95 sm:bottom-6 sm:left-6"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      )}

      {/* Stacked Floating Action Buttons (Bottom-Right Corner) */}
      <div className="pointer-events-none fixed bottom-5 right-4 z-40 flex flex-col items-end gap-3.5 sm:bottom-6 sm:right-6">
        {/* Top Button: Official Green WhatsApp with Real WhatsApp SVG Logo */}
        <div className="group relative flex items-center">
          <span className="pointer-events-none mr-2.5 hidden rounded-full bg-forest-950/90 px-3 py-1 text-xs font-semibold text-white opacity-0 shadow-md transition group-hover:opacity-100 sm:inline-block">
            Chat on WhatsApp
          </span>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="Chat with Jambula Country Hotel on WhatsApp"
            className="pointer-events-auto flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105 hover:bg-[#1ebe5d] active:scale-95"
          >
            <svg viewBox="0 0 32 32" className="h-7 w-7 fill-white" aria-hidden="true">
              <path d="M16.004 3.2c-7.07 0-12.8 5.73-12.8 12.8 0 2.256.59 4.46 1.71 6.4L3.1 28.8l6.58-1.72a12.74 12.74 0 0 0 6.324 1.67h.005c7.068 0 12.796-5.73 12.796-12.8 0-3.42-1.332-6.635-3.75-9.052A12.72 12.72 0 0 0 16.004 3.2Zm0 23.38h-.004a10.6 10.6 0 0 1-5.405-1.48l-.388-.23-3.904 1.02 1.042-3.806-.253-.392A10.57 10.57 0 0 1 5.42 16c0-5.834 4.748-10.58 10.586-10.58 2.826 0 5.483 1.1 7.482 3.1a10.52 10.52 0 0 1 3.1 7.484c0 5.835-4.748 10.576-10.584 10.576Zm5.804-7.92c-.318-.16-1.882-.928-2.174-1.034-.29-.106-.503-.16-.715.16-.212.317-.82 1.033-1.006 1.245-.185.212-.37.238-.688.08-.318-.16-1.342-.494-2.556-1.576-.945-.842-1.582-1.884-1.768-2.202-.185-.317-.02-.488.14-.647.143-.142.317-.37.476-.555.16-.186.212-.318.318-.53.106-.212.053-.397-.027-.556-.08-.16-.715-1.722-.98-2.357-.258-.62-.52-.536-.715-.546-.185-.01-.397-.012-.61-.012-.212 0-.556.08-.847.397-.292.318-1.113 1.087-1.113 2.65 0 1.564 1.14 3.074 1.298 3.286.16.212 2.24 3.42 5.428 4.795.758.327 1.35.522 1.812.668.762.242 1.454.208 2.002.126.61-.09 1.882-.77 2.147-1.512.265-.742.265-1.378.186-1.51-.08-.133-.292-.213-.61-.372Z" />
            </svg>
          </a>
        </div>

        {/* Bottom Button: Jambula Receptionist with Pulsing Radar-Spread Animation */}
        <div className="group relative flex items-center">
          <span className="pointer-events-none mr-2.5 whitespace-nowrap rounded-full bg-[#052e23] px-3 py-1 text-xs font-semibold text-gold-200 opacity-0 shadow-lg transition group-hover:opacity-100">
            Jambula Receptionist
          </span>
          <div className="pointer-events-auto relative flex h-[54px] w-[54px] items-center justify-center">
            {!chatOpen && (
              <>
                <span className="absolute inset-0 animate-radar rounded-full bg-emerald-400/60" />
                <span className="absolute inset-0 animate-radar-delayed rounded-full bg-gold-400/50" />
              </>
            )}
            <button
              type="button"
              onClick={() => setChatOpen((v) => !v)}
              aria-label="Open Jambula Receptionist AI Assistant"
              title="Jambula Receptionist"
              className="relative flex h-[54px] w-[54px] items-center justify-center rounded-full border-2 border-gold-300/80 bg-[#052e23] text-gold-200 shadow-xl transition hover:scale-105 hover:bg-forest-800 active:scale-95"
            >
              <Sparkles className="h-6 w-6" />
              <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full border-2 border-[#052e23] bg-emerald-400" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
