import { NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/utils/rateLimit';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: Request) {
  try {
    const limit = checkRateLimit('register-student', getClientIp(req), 10, 10 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: 'Too many registration attempts. Please try again in a few minutes.' },
        { status: 429 }
      );
    }

    const body = await req.json();
    const fullName = String(body?.fullName || '').trim().slice(0, 120);
    const email = String(body?.email || '').trim().slice(0, 160);
    const phone = String(body?.phone || '').trim().slice(0, 40);
    const status = String(body?.status || '').trim().slice(0, 80);
    const track = String(body?.track || '').trim().slice(0, 160);
    const batch = String(body?.batch || '').trim().slice(0, 80);
    const goal = String(body?.goal || '').trim().slice(0, 1000);

    if (!fullName || !email || !phone || !track) {
      return NextResponse.json(
        { error: 'Please fill in your name, email, phone/WhatsApp number, and course track.' },
        { status: 400 }
      );
    }

    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json({ error: 'Please provide a valid email address.' }, { status: 400 });
    }

    if (phone.length < 7) {
      return NextResponse.json({ error: 'Please provide a valid phone or WhatsApp number.' }, { status: 400 });
    }

    const registrationId = `REG-${Date.now().toString(36).toUpperCase()}`;
    const record = {
      registrationId,
      fullName,
      email,
      phone,
      status,
      track,
      batch,
      goal,
      submittedAt: new Date().toISOString()
    };

    console.info('[STUDENT_REGISTRATION]', JSON.stringify(record));

    const webhookUrl = process.env.REGISTRATION_WEBHOOK_URL;
    if (webhookUrl) {
      try {
        await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(record)
        });
      } catch {
        // Do not block student confirmation if optional webhook fails
      }
    }

    return NextResponse.json({ ok: true, registrationId, record });
  } catch {
    return NextResponse.json({ error: 'Invalid registration payload.' }, { status: 400 });
  }
}
