import { NextResponse } from 'next/server';
import { sendEnquiryEmail } from '@/lib/mailer';

// Nodemailer needs the Node.js runtime (not Edge).
export const runtime = 'nodejs';

export async function POST(req) {
  try {
    const body = await req.json();
    const name = String(body.name || '').trim().slice(0, 100);
    const phone = String(body.phone || '').trim().slice(0, 20);
    const email = String(body.email || '').trim().slice(0, 120);

    if (!name || phone.replace(/\D/g, '').length < 10) {
      return NextResponse.json({ error: 'Please enter your name and a valid phone number.' }, { status: 400 });
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email or leave it blank.' }, { status: 400 });
    }

    const result = await sendEnquiryEmail({ name, phone, email });
    if (result?.error) {
      return NextResponse.json({ error: 'Could not send right now. Please call us instead.' }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Something went wrong. Please call us instead.' }, { status: 500 });
  }
}
