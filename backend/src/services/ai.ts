import { GoogleGenerativeAI } from '@google/generative-ai';
import Groq from 'groq-sdk';
import { HotelContext } from './firestore';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AIReplyResult {
  text: string;
  provider: 'gemini' | 'groq' | 'local-fallback';
  suggestedActions: string[];
}

function formatUGX(amount: number): string {
  return `UGX ${amount.toLocaleString('en-US')}`;
}

function buildSystemPrompt(ctx: HotelContext): string {
  const roomsText = ctx.rooms
    .map(
      (r) =>
        `- ${r.name} (${r.category}): ${formatUGX(r.priceUgx)} / night (~$${Math.round(r.priceUgx / ctx.settings.usdRate)} USD), up to ${r.maxGuests} guests, ${r.available ? 'Available' : 'Currently Booked'}. Amenities: ${r.amenities.join(', ')}. ${r.description}`
    )
    .join('\n');

  const menuText = ctx.menu
    .map((m) => `- [${m.category}] ${m.name}: ${formatUGX(m.priceUgx)} — ${m.description}`)
    .join('\n');

  const eventsText = ctx.events
    .map((e) => `- ${e.title} (${e.capacity}, ${e.priceLabel}): ${e.description}`)
    .join('\n');

  const kbText = ctx.knowledgeBase
    .map((k) => `- [${k.topic}] Q: ${k.question} | A: ${k.answer}`)
    .join('\n');

  return `You are the official AI Receptionist for **${ctx.settings.hotelName}** ("${ctx.settings.tagline}") in **${ctx.settings.address}**.

Persona & Tone:
- Warm, welcoming, concise, luxury Ugandan hospitality.
- Always answer accurately using the LIVE HOTEL DATA below. Never invent prices or phone numbers.
- Keep responses easy to scan on mobile (2–4 short sentences or tidy bullet points).
- When someone wants to book, offer to open the booking form or ask for check-in/check-out dates, room preference, guests, and phone number.

LIVE HOTEL DATA:
- Telephone: ${ctx.settings.phonePrimary} | ${ctx.settings.phoneSecondary}
- WhatsApp: +${ctx.settings.whatsappNumber}
- Email: ${ctx.settings.email}
- Location: ${ctx.settings.address}
- Check-in: ${ctx.settings.checkInTime} | Check-out: ${ctx.settings.checkOutTime}
- Payments: Pay at Hotel, MTN Mobile Money (Merchant: ${ctx.settings.mtnMerchantCode}), Airtel Money (Merchant: ${ctx.settings.airtelMerchantCode})
- Services: Swimming Pool (main + kids pool), Restaurant & Bar, Lush Gardens, Accommodation, Conference & Events

ROOMS & CURRENT RATES:
${roomsText}

DINING & MENU HIGHLIGHTS:
${menuText}

CONFERENCES, WEDDINGS & EVENTS:
${eventsText}

FAQs & POLICIES:
${kbText}
`;
}

function buildSmartFallback(message: string, ctx: HotelContext): string {
  const q = message.toLowerCase();
  if (q.includes('rate') || q.includes('price') || q.includes('room') || q.includes('cost')) {
    const lines = ctx.rooms
      .slice(0, 4)
      .map((r) => `• ${r.name}: ${formatUGX(r.priceUgx)} / night (up to ${r.maxGuests} guests)`)
      .join('\n');
    return `Here are our current nightly room rates at ${ctx.settings.hotelName}:\n${lines}\n\nWould you like to book a room or check specific dates?`;
  }
  if (q.includes('phone') || q.includes('call') || q.includes('contact') || q.includes('whatsapp') || q.includes('email')) {
    return `You can reach ${ctx.settings.hotelName} anytime on:\n• Tel: ${ctx.settings.phonePrimary} / ${ctx.settings.phoneSecondary}\n• Email: ${ctx.settings.email}\n• Location: ${ctx.settings.address}`;
  }
  if (q.includes('food') || q.includes('menu') || q.includes('dining') || q.includes('restaurant') || q.includes('breakfast')) {
    const items = ctx.menu
      .slice(0, 4)
      .map((m) => `• ${m.name} — ${formatUGX(m.priceUgx)}`)
      .join('\n');
    return `Our restaurant serves fresh Ugandan & continental dishes daily:\n${items}\n\nCall ${ctx.settings.phonePrimary} or use the Dining section to reserve a table.`;
  }
  if (q.includes('location') || q.includes('where') || q.includes('jinja') || q.includes('map') || q.includes('direction')) {
    return `${ctx.settings.hotelName} is located in ${ctx.settings.address}, close to the Source of the Nile, Itanda Falls, Bujagali, and White Water Rafting. Call ${ctx.settings.phonePrimary} for directions or airport/town pickup!`;
  }
  if (q.includes('event') || q.includes('wedding') || q.includes('conference') || q.includes('meeting')) {
    return `We host poolside garden weddings (up to 300 guests), corporate conferences, and private celebrations. Call ${ctx.settings.phonePrimary} or ${ctx.settings.phoneSecondary} for a tailored quote.`;
  }
  if (q.includes('pool') || q.includes('swim')) {
    return `Yes! We feature a large main swimming pool and a kids pool surrounded by manicured gardens. In-house guests enjoy complimentary access.`;
  }
  if (q.includes('book') || q.includes('reserve')) {
    return `We'd love to host you! Click "Book Now" on the page, or share your preferred check-in date, check-out date, number of guests, and phone number right here and our team will assist you.`;
  }
  return `Thank you for reaching out to ${ctx.settings.hotelName} in Jinja! We offer accommodation, swimming, restaurant dining, lush gardens, and event spaces. Call us on ${ctx.settings.phonePrimary} / ${ctx.settings.phoneSecondary} or tap a quick option below.`;
}

function getSuggestedActions(message: string): string[] {
  const q = message.toLowerCase();
  if (q.includes('rate') || q.includes('room')) return ['Book a Room', 'Photos', 'Location'];
  if (q.includes('dining') || q.includes('food')) return ['Rates', 'Events', 'Contact'];
  return ['Rates', 'Book a Room', 'Location', 'Contact'];
}

export async function generateReceptionistReply(
  message: string,
  history: ChatMessage[],
  context: HotelContext
): Promise<AIReplyResult> {
  const systemPrompt = buildSystemPrompt(context);
  const suggestedActions = getSuggestedActions(message);

  // 1. Primary: Free-tier Gemini API
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    try {
      const genAI = new GoogleGenerativeAI(geminiKey);
      const model = genAI.getGenerativeModel({
        model: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
        systemInstruction: systemPrompt,
      });

      const formattedHistory = history.slice(-10).map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));

      const chat = model.startChat({ history: formattedHistory });
      const result = await chat.sendMessage(message);
      const text = result.response.text()?.trim();
      if (text) {
        return { text, provider: 'gemini', suggestedActions };
      }
    } catch (err) {
      console.warn('Gemini call failed, trying Groq fallback:', (err as Error).message);
    }
  }

  // 2. Fallback: Free-tier Groq API
  const groqKey = process.env.GROQ_API_KEY;
  if (groqKey) {
    try {
      const groq = new Groq({ apiKey: groqKey });
      const completion = await groq.chat.completions.create({
        model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: systemPrompt },
          ...history.slice(-10).map((m) => ({ role: m.role, content: m.content })),
          { role: 'user', content: message },
        ],
        temperature: 0.5,
        max_tokens: 450,
      });
      const text = completion.choices[0]?.message?.content?.trim();
      if (text) {
        return { text, provider: 'groq', suggestedActions };
      }
    } catch (err) {
      console.warn('Groq fallback failed, using smart local response:', (err as Error).message);
    }
  }

  // 3. Always-on local grounded fallback
  return {
    text: buildSmartFallback(message, context),
    provider: 'local-fallback',
    suggestedActions,
  };
}
