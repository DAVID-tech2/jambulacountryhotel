const API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'https://jambulacountryhotel.onrender.com';

export async function uploadImageToImageKit(
  file: File,
  folder = import.meta.env.VITE_IMAGEKIT_FOLDER || '/JambulaCountryHotel'
): Promise<string> {
  const publicKey = import.meta.env.VITE_IMAGEKIT_PUBLIC_KEY;
  if (!publicKey || publicKey === 'your_imagekit_public_key') {
    throw new Error('ImageKit is not configured yet. You can paste a direct image URL or configure ImageKit env keys.');
  }

  const authRes = await fetch(`${API_BASE}/api/imagekit/auth`);
  if (!authRes.ok) {
    const err = await authRes.json().catch(() => ({}));
    throw new Error(err.error || 'Could not obtain ImageKit upload signature from backend.');
  }

  const { signature, expire, token } = await authRes.json();
  const formData = new FormData();
  formData.append('file', file);
  formData.append('fileName', `${Date.now()}-${file.name.replace(/\s+/g, '-')}`);
  formData.append('publicKey', publicKey);
  formData.append('signature', signature);
  formData.append('expire', String(expire));
  formData.append('token', token);
  formData.append('folder', folder);

  const uploadRes = await fetch('https://upload.imagekit.io/api/v1/files/upload', {
    method: 'POST',
    body: formData,
  });

  if (!uploadRes.ok) {
    throw new Error('ImageKit upload failed.');
  }

  const data = await uploadRes.json();
  return data.url as string;
}

export function formatMoney(ugx: number, currency: 'UGX' | 'USD', usdRate = 3700): string {
  if (currency === 'USD') {
    const usd = Math.max(1, Math.round(ugx / usdRate));
    return `$${usd.toLocaleString('en-US')}`;
  }
  return `UGX ${ugx.toLocaleString('en-US')}`;
}

export function generateBookingReference(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `JCH-${year}-${rand}`;
}

export function calculateNights(checkIn: string, checkOut: string): number {
  if (!checkIn || !checkOut) return 1;
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 1;
}

export function sanitizePhoneForLink(phone: string): string {
  return phone.replace(/[^\d+]/g, '');
}

export function buildWhatsAppUrl(whatsappNumber: string, text: string): string {
  const clean = whatsappNumber.replace(/\D/g, '');
  return `https://wa.me/${clean}?text=${encodeURIComponent(text)}`;
}
