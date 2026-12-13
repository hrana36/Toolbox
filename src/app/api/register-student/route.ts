import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const fullName = String(body?.fullName || '').trim();
    const email = String(body?.email || '').trim();
    const phone = String(body?.phone || '').trim();
    const status = String(body?.status || '').trim();
    const track = String(body?.track || '').trim();
    const batch = String(body?.batch || '').trim();
    const goal = String(body?.goal || '').trim();

    if (!fullName || !email || !phone || !track) {
      return NextResponse.json(
        { error: 'Please fill in your name, email, phone/WhatsApp number, and course track.' },
        { status: 400 }
      );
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
