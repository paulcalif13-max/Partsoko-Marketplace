import { NextResponse } from 'next/server';
import { sendCalreeEmail } from '@/lib/emailService';
import { PRIVACY_CONFIG, REQUEST_TYPES } from '@/lib/privacy';

// Minimal in-memory throttle (per server instance) to stop the form being used for spam.
const hits = new Map<string, { n: number; t: number }>();
function limited(ip: string) {
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || now - h.t > 3600_000) { hits.set(ip, { n: 1, t: now }); return false; }
  h.n += 1;
  return h.n > 5;
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function POST(request: Request) {
  try {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    if (limited(ip)) {
      return NextResponse.json({ message: 'Too many requests. Please try again later.' }, { status: 429 });
    }

    const body = await request.json();
    const type = REQUEST_TYPES.find(t => t.id === body.requestType);
    const name = String(body.name || '').trim().slice(0, 120);
    const email = String(body.email || '').trim().toLowerCase().slice(0, 254);
    const phone = String(body.phone || '').trim().slice(0, 30);
    const details = String(body.details || '').trim().slice(0, 3000);

    if (!type || !name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ message: 'Please choose a request type and give your name and a valid email.' }, { status: 400 });
    }

    const reference = `DSR-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const received = new Date();
    const due = new Date(received.getTime() + type.days * 86400_000);
    const dueStr = due.toISOString().slice(0, 10);

    // Internal record + task for whoever handles privacy requests. This email IS the audit trail
    // until requests are moved into the database — keep it (retention: 3 years).
    const officer = process.env.PRIVACY_OFFICER_EMAIL || process.env.SMTP_USER || PRIVACY_CONFIG.privacyEmail;
    await sendCalreeEmail({
      to: officer,
      replyTo: email,
      category: 'PRIVACY_REQUEST',
      subject: `[${reference}] ${type.id} request – respond by ${dueStr}`,
      html: `<h2>Privacy request ${reference}</h2>
<p><b>Type:</b> ${esc(type.label)}<br/><b>Statutory deadline:</b> ${type.days} days (by ${dueStr})</p>
<p><b>Name:</b> ${esc(name)}<br/><b>Email:</b> ${esc(email)}<br/><b>Phone:</b> ${esc(phone || '-')}</p>
<p><b>Details:</b><br/>${esc(details || '-').replace(/\n/g, '<br/>')}</p>
<p>Verify the requester's identity before disclosing or deleting anything.</p>`,
    });

    // Acknowledgement to the requester.
    await sendCalreeEmail({
      to: email,
      category: 'PRIVACY_REQUEST_ACK',
      subject: `We received your privacy request (${reference})`,
      html: `<p>Hello ${esc(name)},</p>
<p>We have received your request: <b>${esc(type.label)}</b>. Your reference is <b>${reference}</b>.</p>
<p>We will respond within ${type.days} days (by ${dueStr}). We may ask you to confirm your identity first so your data is not shared with anyone else.</p>
<p>${esc(PRIVACY_CONFIG.brand)} privacy team</p>`,
    });

    return NextResponse.json({ success: true, reference, respondBy: dueStr, days: type.days });
  } catch {
    return NextResponse.json({ message: 'Could not submit your request. Please email us instead.' }, { status: 500 });
  }
}
