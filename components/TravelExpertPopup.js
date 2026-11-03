'use client';

import { useEffect, useState } from 'react';

const PHONE = process.env.NEXT_PUBLIC_BUSINESS_PHONE || '+917975630631';
const PHONE_DISPLAY = process.env.NEXT_PUBLIC_BUSINESS_PHONE_DISPLAY || '079756 30631';

// How long a visitor is on the homepage before the popup appears.
const POPUP_DELAY_MS = 40000;

const inputCls =
  'focus-ring w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm text-asphalt placeholder:text-asphalt/40';

export default function TravelExpertPopup() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '' });
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [error, setError] = useState('');

  useEffect(() => {
    if (sessionStorage.getItem('ntt_popup_shown')) return;
    const t = setTimeout(() => {
      setOpen(true);
      sessionStorage.setItem('ntt_popup_shown', '1');
    }, POPUP_DELAY_MS);
    return () => clearTimeout(t);
  }, []);

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) return setError('Please enter your name.');
    if (form.phone.replace(/\D/g, '').length < 10) return setError('Please enter a valid phone number.');
    setError('');
    setStatus('sending');
    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not send. Please call us instead.');
      setStatus('sent');
    } catch (err) {
      setStatus('error');
      setError(err.message);
    }
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-asphalt/60 px-5"
      onClick={() => setOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-gradient-to-br from-mist to-white p-8 shadow-ticket sm:p-10"
      >
        <button
          onClick={() => setOpen(false)}
          aria-label="Close"
          className="focus-ring absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-amber text-white hover:bg-amber-dark"
        >
          ✕
        </button>

        <div className="text-xs font-bold uppercase tracking-widest text-amber-dark">Say hello to,</div>
        <div className="mt-1 font-display text-3xl font-extrabold text-asphalt sm:text-4xl">
          Your <span className="text-amber">24×7</span>
          <br />
          Travel Expert
        </div>

        {status === 'sent' ? (
          <div className="mt-6 rounded-xl bg-route-green/10 p-4 text-sm font-semibold text-asphalt">
            ✅ Thanks, {form.name.trim().split(' ')[0]}! Our travel expert will call you shortly.
          </div>
        ) : (
          <>
            <p className="mt-3 text-sm text-asphalt/60">Share your details and we&apos;ll call you back with the best fare.</p>
            <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3" noValidate>
              <input
                type="text"
                autoComplete="name"
                placeholder="Your name *"
                value={form.name}
                onChange={update('name')}
                className={inputCls}
                required
              />
              <input
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="Phone number *"
                value={form.phone}
                onChange={update('phone')}
                className={inputCls}
                required
              />
              <input
                type="email"
                autoComplete="email"
                placeholder="Email (optional)"
                value={form.email}
                onChange={update('email')}
                className={inputCls}
              />
              {error && <p className="text-xs font-medium text-amber-dark">{error}</p>}
              <button
                type="submit"
                disabled={status === 'sending'}
                className="focus-ring mt-1 rounded-full bg-amber px-5 py-3 font-display text-base font-bold text-white hover:bg-amber-dark disabled:opacity-60"
              >
                {status === 'sending' ? 'Sending…' : 'Request a Call Back'}
              </button>
            </form>
          </>
        )}

        <div className="mt-5 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
          <a
            href={`tel:${PHONE}`}
            className="focus-ring flex items-center gap-2 rounded-full bg-white px-5 py-3 font-display text-lg font-bold text-asphalt shadow-sm"
          >
            📞 {PHONE_DISPLAY}
          </a>
          <a
            href={`tel:${PHONE}`}
            className="focus-ring text-sm font-bold uppercase tracking-wide text-amber-dark hover:underline"
          >
            Talk to us
          </a>
        </div>
      </div>
    </div>
  );
}
