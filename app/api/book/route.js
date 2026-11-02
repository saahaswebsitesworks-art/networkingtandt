import { NextResponse } from 'next/server';
import { addBooking, getBookings, makeBookingId } from '@/lib/db';
import { sendBookingEmail } from '@/lib/mailer';
import { paymentBreakdown } from '@/lib/payments';

// Nodemailer needs the Node.js runtime (not Edge).
export const runtime = 'nodejs';

export async function POST(req) {
  try {
    const body = await req.json();

    if (!body.name || !body.phone) {
      return NextResponse.json({ error: 'Name and phone are required' }, { status: 400 });
    }

    // Work out the payment split on the server from the fare + chosen option,
    // so the recorded amounts can't be tampered with from the browser. Group /
    // enquiry-only trips can't be prepaid, so they're always "pay after".
    const isEnquiry = !!body.price?.enquiryOnly;
    const optionId = isEnquiry ? 'later' : body.payment?.optionId || 'later';
    const split = paymentBreakdown(body.price?.total || 0, optionId);

    const paid = body.payment?.razorpayPaymentId && split.requiresPayment;
    const paymentStatus = paid ? split.status : 'not_paid';
    const amountPaid = paid ? split.payNow : 0;
    const balanceDue = paid ? split.balance : split.baseTotal;
    // When paid online, the fare total includes the (hidden) gateway fee so
    // paid + balance always adds up on the customer's confirmation.
    const price =
      paid && body.price ? { ...body.price, total: split.total } : body.price || null;

    const paymentMode = !split.requiresPayment
      ? 'Pay after ride (cash / UPI to driver)'
      : paid
      ? split.pct >= 1
        ? 'Paid in full online (Razorpay)'
        : '25% advance paid online (Razorpay); balance to driver'
      : 'Advance selected — payment not completed';

    const booking = {
      id: makeBookingId(),
      createdAt: new Date().toISOString(),
      // A completed online payment confirms the ride immediately; otherwise
      // the team confirms manually.
      status: paid ? 'Confirmed' : 'Pending',
      name: body.name,
      phone: body.phone,
      email: body.email || '',
      tripType: body.tripType,
      tripTypeLabel: body.tripTypeLabel,
      vehicleId: body.vehicleId,
      vehicleLabel: body.vehicleLabel,
      pickup: body.pickup || '',
      drop: body.drop || '',
      stops: Array.isArray(body.stops) ? body.stops : [],
      date: body.date || '',
      time: body.time || '',
      days: body.days || 1,
      km: body.km || 0,
      notes: body.notes || '',
      price,
      gatewayFee: paid ? split.gatewayFee : 0, // internal (admin) only
      // Payment
      paymentOption: optionId,
      paymentMode,
      paymentStatus, // 'not_paid' | 'advance_paid' | 'paid'
      amountPaid, // INR collected online now
      balanceDue, // INR still to pay the driver
      razorpayOrderId: body.payment?.razorpayOrderId || '',
      razorpayPaymentId: body.payment?.razorpayPaymentId || '',
    };

    await addBooking(booking);

    // AWAIT the email so Vercel doesn't shut the function down before it's
    // sent. Failures are logged but never block the booking — it's already
    // saved above, and the customer still gets a success response.
    try {
      const mailResult = await sendBookingEmail(booking);
      if (mailResult?.error) {
        console.error('[booking email] failed for', booking.id, mailResult.code || '', mailResult.error);
      } else if (mailResult?.skipped) {
        console.warn('[booking email] skipped for', booking.id, mailResult.missing || '');
      }
    } catch (err) {
      console.error('[booking email] failed to send for', booking.id, err?.message || err);
    }

    return NextResponse.json({ ok: true, booking });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Something went wrong. Please call us instead.' }, { status: 500 });
  }
}

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const phone = searchParams.get('phone');

  // This endpoint is public (used by the "My Bookings" phone lookup) and
  // must always filter by phone — it never returns the full list, even to
  // an admin browsing from the same device. The admin dashboard reads
  // bookings directly via getBookings() server-side, not through this route.
  if (!phone) {
    return NextResponse.json({ error: 'Not authorized' }, { status: 401 });
  }

  const all = await getBookings();
  const mine = all.filter((b) => b.phone.replace(/\D/g, '').endsWith(phone.replace(/\D/g, '')));
  return NextResponse.json({ bookings: mine });
}