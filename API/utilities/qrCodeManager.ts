
import QRCode from 'qrcode';

export async function generateEventUserQR(eventId: string, userId: string): Promise<string> {
  const qrPayload = { eventId, userId };
  const qrString = JSON.stringify(qrPayload);
  return await QRCode.toDataURL(qrString);
}

export function validateEventUserQR(qrString: string, eventId: string, userId: string): boolean {
  try {
    const payload = JSON.parse(qrString);
    return payload.eventId === eventId && payload.userId === userId;
  } catch {
    return false;
  }
}