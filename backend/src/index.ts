import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { z } from 'zod';
import { getLiveHotelContext, saveChatLead, db } from './services/firestore';
import { generateReceptionistReply } from './services/ai';
import { getImageKitAuthParams, isImageKitConfigured } from './services/imagekit';
import { sendBookingAlertEmail, sendInquiryAlertEmail } from './services/email';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      const allowed = [
        process.env.FRONTEND_URL,
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'http://localhost:4173',
      ].filter(Boolean) as string[];
      if (!origin || allowed.includes(origin) || origin.endsWith('.vercel.app') || origin.endsWith('.netlify.app') || origin.endsWith('.web.app')) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many messages. Please pause a moment and try again.' },
});

const alertLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
});

// UptimeRobot keep-alive health check
app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'jambula-country-hotel-api',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    aiProviders: {
      gemini: Boolean(process.env.GEMINI_API_KEY),
      groq: Boolean(process.env.GROQ_API_KEY),
    },
    firebaseConnected: Boolean(db),
    imageKitConfigured: isImageKitConfigured(),
  });
});

app.get('/api/hotel/context', async (_req, res) => {
  try {
    const context = await getLiveHotelContext();
    res.json({ ok: true, data: context });
  } catch (err) {
    console.error('Context fetch error:', err);
    res.status(500).json({ ok: false, error: 'Failed to load hotel context' });
  }
});

const ChatRequestSchema = z.object({
  message: z.string().min(1).max(1200),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(1500),
      })
    )
    .max(20)
    .optional()
    .default([]),
  guestInfo: z
    .object({
      name: z.string().max(120).optional(),
      phone: z.string().max(40).optional(),
      email: z.string().max(120).optional(),
    })
    .optional(),
});

app.post('/api/chat', chatLimiter, async (req, res) => {
  const parsed = ChatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid chat request payload', details: parsed.error.flatten() });
  }

  try {
    const context = await getLiveHotelContext();
    const { message, history, guestInfo } = parsed.data;
    const reply = await generateReceptionistReply(message, history, context);

    // Optional lead capture if the guest mentions a phone number or provides guestInfo
    const phoneMatch = message.match(/(?:\+?256|0)\s*7\d{2}[\s-]?\d{3}[\s-]?\d{3}/);
    if (guestInfo?.phone || phoneMatch) {
      await saveChatLead({
        name: guestInfo?.name || 'AI Chat Guest',
        phone: guestInfo?.phone || phoneMatch?.[0] || '',
        email: guestInfo?.email || '',
        message,
        source: 'ai-receptionist',
      });
    }

    return res.json({
      reply: reply.text,
      provider: reply.provider,
      suggestedActions: reply.suggestedActions,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('AI chat error:', err);
    return res.status(500).json({
      error: 'Our AI receptionist is temporarily busy. Please call us on 0754 383 359 or 0772 221 673.',
    });
  }
});

// Signed ImageKit auth endpoint for Admin CMS image uploads
app.get('/api/imagekit/auth', (_req, res) => {
  if (!isImageKitConfigured()) {
    return res.status(503).json({
      error: 'ImageKit is not configured on the backend yet. Set IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY, and IMAGEKIT_URL_ENDPOINT.',
    });
  }
  try {
    const authParams = getImageKitAuthParams();
    return res.json(authParams);
  } catch (err) {
    console.error('ImageKit auth error:', err);
    return res.status(500).json({ error: 'Failed to generate ImageKit upload signature' });
  }
});

const BookingAlertSchema = z.object({
  referenceCode: z.string(),
  guestName: z.string(),
  guestPhone: z.string(),
  guestEmail: z.string().optional().default(''),
  roomName: z.string(),
  checkIn: z.string(),
  checkOut: z.string(),
  nights: z.number(),
  guests: z.number(),
  totalUgx: z.number(),
  paymentMethod: z.string(),
  transactionId: z.string().optional().default(''),
  specialRequests: z.string().optional().default(''),
});

app.post('/api/alerts/booking', alertLimiter, async (req, res) => {
  const parsed = BookingAlertSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid booking alert payload' });
  }
  try {
    const sent = await sendBookingAlertEmail(parsed.data);
    return res.json({ ok: true, emailSent: sent });
  } catch (err) {
    console.error('Booking alert error:', err);
    return res.json({ ok: true, emailSent: false });
  }
});

const InquiryAlertSchema = z.object({
  type: z.enum(['contact', 'dining', 'event', 'newsletter', 'review']),
  name: z.string().optional().default('Guest'),
  email: z.string().optional().default(''),
  phone: z.string().optional().default(''),
  details: z.string(),
});

app.post('/api/alerts/inquiry', alertLimiter, async (req, res) => {
  const parsed = InquiryAlertSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid inquiry alert payload' });
  }
  try {
    const sent = await sendInquiryAlertEmail(parsed.data);
    return res.json({ ok: true, emailSent: sent });
  } catch (err) {
    console.error('Inquiry alert error:', err);
    return res.json({ ok: true, emailSent: false });
  }
});

app.listen(PORT, () => {
  console.log(`Jambula Country Hotel API running on port ${PORT}`);
});
