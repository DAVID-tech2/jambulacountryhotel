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
        `- ${r.name} (${r.category}): ${r.available ? 'Available' : 'Coming Very Soon (finishing touches underway)'} — Expected rate ${formatUGX(r.priceUgx)} / night (~$${Math.round(r.priceUgx / ctx.settings.usdRate)} USD), up to ${r.maxGuests} guests. Amenities: ${r.amenities.join(', ')}. ${r.description}`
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

  return `You are the warm, intelligent, attentive human-feeling AI Receptionist for **${ctx.settings.hotelName}** ("${ctx.settings.tagline}") in **${ctx.settings.address}**.

How to speak (VERY IMPORTANT):
- Converse naturally like a thoughtful, well-spoken, wise front-desk host — similar to how ChatGPT or Gemini responds.
- Always answer the EXACT question the guest asked first! Never ignore a greeting or jump straight into a generic sales pitch.
  - If someone asks "How are you?", warmly reply like a real person (e.g. "I'm doing wonderfully, thank you for asking! It's a lovely day here in Jinja. How are you doing, and how can I help make your day special?").
  - If someone greets you ("hi", "hello", "good morning/afternoon"), greet them back warmly and naturally.
  - If someone asks a general question about Jinja, travel tips, Uganda, planning a weekend, or anything helpful, answer thoughtfully and wisely, weaving in ${ctx.settings.hotelName} only where it genuinely fits.
- Do NOT repeat canned bullet lists unless the guest actually asks for rates, menu items, or contact details.
- Never mention a "bar" or alcoholic bar services; focus on our serene **Restaurant**, **Swimming Pool**, **Lush Gardens**, **Events**, and upcoming **Rooms & Suites**.
- Be honest about room availability: our **Swimming Pool, Restaurant, Lush Gardens, and Event Grounds are OPEN NOW**, while our new **Rooms & Suites building is completing final finishing touches and opening very soon** (invite guests to join the Priority Waitlist).
- Keep tone warm, respectful, concise, and easy to read on a phone.

LIVE HOTEL FACTS (use naturally when relevant — never invent prices or phone numbers):
- Hotel: ${ctx.settings.hotelName} — "${ctx.settings.tagline}"
- Location: ${ctx.settings.address}
- Telephone: ${ctx.settings.phonePrimary} | ${ctx.settings.phoneSecondary}
- WhatsApp: +${ctx.settings.whatsappNumber}
- Email: ${ctx.settings.email}
- Check-in: ${ctx.settings.checkInTime} | Check-out: ${ctx.settings.checkOutTime}
- Payments: Pay at Hotel, MTN Mobile Money (Merchant: ${ctx.settings.mtnMerchantCode}), Airtel Money (Merchant: ${ctx.settings.airtelMerchantCode})
- Open Now: Swimming Pool (main + kids pool), Restaurant, Lush Gardens, Conference/Wedding/Event Grounds

ROOMS & SUITES (COMING VERY SOON):
${roomsText}

RESTAURANT MENU:
${menuText}

EVENTS & CONFERENCES:
${eventsText}

FAQs & POLICIES:
${kbText}
`;
}

function buildSmartFallback(message: string, ctx: HotelContext): string {
  const q = message.toLowerCase().replace(/[^a-z0-9\s']/g, '').trim();

  if (/\b(how a u|how are u|how are you|how r u|howre you|hw r u|how is it going|how u doing|how you doing|hows it going)\b/.test(q)) {
    return `I'm doing really well, thank you for asking! It's a lovely day here in Jinja. How are you doing today, and how can I help you?`;
  }
  if (/^(yo+|yoo+|hey+|heyy+|hi+|hello+|hlo|sup|wassup|whatsup|good morning|good afternoon|good evening|greetings)\b/.test(q)) {
    return `Hey there! Warm welcome to ${ctx.settings.hotelName}. How are you doing today? Feel free to chat or ask anything about our pool, restaurant, events, or Jinja!`;
  }
  if (/\b(am good|im good|i am good|am fine|im fine|i am fine|doing great|doing well)\b/.test(q) && q.split(' ').length <= 5) {
    return `Glad to hear you're doing well! Anything special you're planning today — maybe a relaxing swim, a good meal, or an event in Jinja?`;
  }
  if (/\b(thank you|thanks|thx|appreciate|webale)\b/.test(q)) {
    return `You're very welcome! It's always my pleasure to help. Feel free to ask anytime or reach our team directly on ${ctx.settings.phonePrimary} / ${ctx.settings.phoneSecondary}.`;
  }
  if (/\b(who are you|your name|what can you do)\b/.test(q)) {
    return `I'm the ${ctx.settings.hotelName} Receptionist — here to answer your questions warmly, help you explore our restaurant, swimming pool, gardens, events, and upcoming rooms, and share tips for visiting Jinja!`;
  }
  if (/\b(bye|goodbye|see you|later)\b/.test(q)) {
    return `Take care and thank you for chatting with us! We look forward to welcoming you at ${ctx.settings.hotelName} in Jinja.`;
  }
  if (q.includes('rate') || q.includes('price') || q.includes('room') || q.includes('cost') || q.includes('sleep') || q.includes('stay')) {
    const lines = ctx.rooms
      .slice(0, 4)
      .map((r) => `• ${r.name}: Coming Soon (expected ${formatUGX(r.priceUgx)} / night)`)
      .join('\n');
    return `Our brand-new accommodation building is completing its final finishing touches and opening very soon!\n${lines}\n\nIn the meantime, our swimming pool, restaurant, gardens, and events space are open today. You can join the priority waitlist right on the page!`;
  }
  if (q.includes('phone') || q.includes('call') || q.includes('contact') || q.includes('whatsapp') || q.includes('email')) {
    return `You can reach ${ctx.settings.hotelName} anytime on:\n• Tel: ${ctx.settings.phonePrimary} / ${ctx.settings.phoneSecondary}\n• Email: ${ctx.settings.email}\n• Location: ${ctx.settings.address}`;
  }
  if (q.includes('food') || q.includes('menu') || q.includes('dining') || q.includes('restaurant') || q.includes('eat') || q.includes('breakfast') || q.includes('lunch') || q.includes('dinner')) {
    const items = ctx.menu
      .slice(0, 5)
      .map((m) => `• ${m.name} — ${formatUGX(m.priceUgx)}`)
      .join('\n');
    return `Our restaurant is open daily (6:30 AM – 10:30 PM) serving freshly prepared dishes:\n${items}\n\nWould you like me to help you reserve a table?`;
  }
  if (q.includes('location') || q.includes('where') || q.includes('jinja') || q.includes('map') || q.includes('direction')) {
    return `We're located in ${ctx.settings.address} — a great base near the Source of the Nile (15–25 min drive), Bujagali & White Water Rafting (30–40 min), and Itanda Falls (50–60 min). Call ${ctx.settings.phonePrimary} anytime for directions!`;
  }
  if (q.includes('event') || q.includes('wedding') || q.includes('conference') || q.includes('meeting') || q.includes('party')) {
    return `Yes! We host poolside garden weddings (up to 300 guests), corporate conferences, workshops, and private family celebrations. Call ${ctx.settings.phonePrimary} or ${ctx.settings.phoneSecondary} for a custom quote.`;
  }
  if (q.includes('pool') || q.includes('swim')) {
    return `Yes, our spacious main swimming pool and kids pool are open daily amidst manicured gardens — perfect for relaxing afternoons with family and friends!`;
  }
  const kbHit = ctx.knowledgeBase.find(
    (k) =>
      q.includes(k.topic.toLowerCase()) ||
      k.question.toLowerCase().split(' ').some((w) => w.length > 4 && q.includes(w))
  );
  if (kbHit) return kbHit.answer;

  return `That's a great question! At ${ctx.settings.hotelName} in Jinja, our swimming pool, restaurant, gardens, and event spaces are open now (with our new guest rooms opening very soon). Could you tell me a little more about what you're looking for, or call us on ${ctx.settings.phonePrimary}?`;
}

function getSuggestedActions(message: string): string[] {
  const q = message.toLowerCase();
  if (q.includes('rate') || q.includes('room')) return ['Dining', 'Photos', 'Location'];
  if (q.includes('dining') || q.includes('food')) return ['Events', 'Location', 'Contact'];
  return ['Rates', 'Dining', 'Location', 'Contact'];
}

export async function generateReceptionistReply(
  message: string,
  history: ChatMessage[],
  context: HotelContext
): Promise<AIReplyResult> {
  const systemPrompt = buildSystemPrompt(context);
  const suggestedActions = getSuggestedActions(message);

  // 1. Primary Fast Conversational AI: Groq (Llama 3.3 70B -> 3.1 8B)
  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (groqKey) {
    const groqModels = Array.from(
      new Set([
        process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
        'llama-3.1-8b-instant',
      ])
    );
    for (const modelName of groqModels) {
      try {
        const groq = new Groq({ apiKey: groqKey });
        const completion = await groq.chat.completions.create({
          model: modelName,
          messages: [
            { role: 'system', content: systemPrompt },
            ...history.slice(-14).map((m) => ({ role: m.role, content: m.content })),
            { role: 'user', content: message },
          ],
          temperature: 0.75,
          max_tokens: 550,
        });
        const text = completion.choices[0]?.message?.content?.trim();
        if (text) {
          return { text, provider: 'groq', suggestedActions };
        }
      } catch (err) {
        console.warn(`Groq (${modelName}) call failed:`, (err as Error).message);
      }
    }
  }

  // 2. Fallback: Gemini API (only if standard key works)
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiKey) {
    const geminiModels = Array.from(
      new Set([process.env.GEMINI_MODEL || 'gemini-2.0-flash', 'gemini-2.5-flash'])
    );
    for (const modelName of geminiModels) {
      try {
        const genAI = new GoogleGenerativeAI(geminiKey);
        const model = genAI.getGenerativeModel({
          model: modelName,
          systemInstruction: systemPrompt,
          generationConfig: {
            temperature: 0.75,
            maxOutputTokens: 550,
          },
        });

        const formattedHistory = history.slice(-14).map((m) => ({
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
        console.warn(`Gemini (${modelName}) fallback failed:`, (err as Error).message);
      }
    }
  }

  // 3. Always-on conversational local fallback
  return {
    text: buildSmartFallback(message, context),
    provider: 'local-fallback',
    suggestedActions,
  };
}
