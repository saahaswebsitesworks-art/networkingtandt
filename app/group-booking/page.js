'use client';

import { useEffect, useState } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ConfirmationCard from '@/components/ConfirmationCard';
import { GroupIcon } from '@/components/Icons';
import { vehiclesForTripType } from '@/lib/pricing';
import { getRates } from '@/lib/rates-client';

const todayStr = () => new Date().toISOString().slice(0, 10);

// "Mini Bus 33 Seater — Non AC" -> { base: "Mini Bus 33 Seater", ac: false }
// Labels without an AC suffix (Sedan, Innova…) get ac: null.
const AC_SUFFIX = /\s*(?:[—–-]\s*|\()\s*(non[\s-]?ac|ac)\s*\)?\s*$/i;
function splitAc(label = '') {
  const m = label.match(AC_SUFFIX);
  if (!m) return { base: label.trim(), ac: null };
  return { base: label.slice(0, m.index).trim(), ac: !/^non/i.test(m[1]) };
}

// Group vehicles into one entry per model, with its AC / Non AC variants,
// smallest first: [{ base, seats, variants: { ac?: id, nonAc?: id, plain?: id } }]
function groupVehicles(options) {
  const groups = new Map();
  for (const v of options) {
    const { base, ac } = splitAc(v.label);
    if (!groups.has(base)) groups.set(base, { base, seats: v.seats, variants: {} });
    const g = groups.get(base);
    g.variants[ac === null ? 'plain' : ac ? 'ac' : 'nonAc'] = v.id;
    g.seats = Math.max(g.seats || 0, v.seats || 0);
  }
  return [...groups.values()].sort((a, b) => (a.seats || 0) - (b.seats || 0));
}

export default function GroupBookingPage() {
  const [rates, setRates] = useState(null);
  const [model, setModel] = useState(''); // grouped vehicle name, e.g. "Mini Bus 33 Seater"
  const [acChoice, setAcChoice] = useState('ac'); // 'ac' | 'nonAc'
  const [pickup, setPickup] = useState('');
  const [drop, setDrop] = useState('');
  const [date, setDate] = useState(todayStr());
  const [groupSize, setGroupSize] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    getRates()
      .then((data) => {
        setRates(data);
        const groups = groupVehicles(vehiclesForTripType(data.vehicles, 'group'));
        if (groups[0]) setModel(groups[0].base);
      });
  }, []);

  const vehicleGroups = rates ? groupVehicles(vehiclesForTripType(rates.vehicles, 'group')) : [];
  const selectedGroup = vehicleGroups.find((g) => g.base === model);
  const hasAcChoice = !!(selectedGroup?.variants.ac && selectedGroup?.variants.nonAc);
  const vehicleId = selectedGroup
    ? selectedGroup.variants[acChoice] ||
      selectedGroup.variants.ac ||
      selectedGroup.variants.nonAc ||
      selectedGroup.variants.plain
    : '';

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!name.trim() || !phone.trim() || !pickup.trim()) {
      setError('Please enter your name, phone number and pickup location.');
      return;
    }
    setSubmitting(true);

    const vehicle = rates?.vehicles?.[vehicleId];
    const booking = {
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      tripType: 'group',
      tripTypeLabel: 'Bus / Tempo Traveller (Enquiry)',
      vehicleId,
      vehicleLabel: vehicle?.label || 'Group vehicle',
      pickup,
      drop,
      date,
      time: '',
      days: 1,
      km: 0,
      notes: groupSize ? `Group size: ${groupSize}. ${notes}` : notes,
      price: { enquiryOnly: true, label: vehicle?.label },
    };

    try {
      const res = await fetch('/api/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(booking),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Something went wrong');
      setResult(data.booking);
    } catch (err) {
      setError(err.message + ' — please call or WhatsApp us directly instead.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main>
      <Header />

      <section className="bg-asphalt-gradient py-14 text-center text-white">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10">
          <GroupIcon className="h-9 w-9" />
        </div>
        <h1 className="mt-4 font-display text-3xl font-bold sm:text-4xl">Group &amp; Bus Bookings</h1>
        <p className="mx-auto mt-2 max-w-xl px-5 text-sm text-white/70">
          Mini buses, 33-seaters and 50-seater buses (AC &amp; Non-AC) are quoted individually depending on your
          route and group size. Share your details and our team will call or WhatsApp you a price.
        </p>
      </section>

      <div className="mx-auto max-w-2xl px-5 py-10">
        {result ? (
          <ConfirmationCard booking={result} />
        ) : (
          <form onSubmit={handleSubmit} className="rounded-2xl border border-black/5 bg-white p-6 shadow-ticket sm:p-8">
            <fieldset>
              <legend className="mb-2 block text-xs font-semibold uppercase tracking-wide text-asphalt/50">
                Vehicle type
              </legend>
              {!rates ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="h-[4.5rem] animate-pulse rounded-xl bg-mist" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {vehicleGroups.map((g) => {
                    const selected = g.base === model;
                    return (
                      <label
                        key={g.base}
                        className={`relative flex cursor-pointer flex-col rounded-xl border-2 px-3 py-3 transition ${
                          selected
                            ? 'border-route-teal bg-route-teal/5 shadow-sm'
                            : 'border-black/10 bg-white hover:border-route-teal/40'
                        }`}
                      >
                        <input
                          type="radio"
                          name="vehicle-model"
                          value={g.base}
                          checked={selected}
                          onChange={() => setModel(g.base)}
                          className="sr-only"
                        />
                        <span className="pr-5 text-sm font-semibold leading-snug text-asphalt">{g.base}</span>
                        {g.seats > 0 && (
                          <span className="mt-1 text-xs text-asphalt/55">
                            {g.seats} {g.seats === 1 ? 'seat' : 'seats'}
                          </span>
                        )}
                        <span
                          aria-hidden="true"
                          className={`absolute right-2.5 top-2.5 flex h-4 w-4 items-center justify-center rounded-full border-2 ${
                            selected ? 'border-route-teal bg-route-teal' : 'border-black/20'
                          }`}
                        >
                          {selected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </fieldset>

            {hasAcChoice && (
              <fieldset className="mt-4">
                <legend className="mb-2 block text-xs font-semibold uppercase tracking-wide text-asphalt/50">
                  Air conditioning
                </legend>
                <div className="flex gap-3">
                  {[
                    { key: 'ac', label: 'AC' },
                    { key: 'nonAc', label: 'Non AC' },
                  ].map((o) => {
                    const selected = acChoice === o.key;
                    return (
                      <label
                        key={o.key}
                        className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border-2 px-4 py-2.5 text-sm font-semibold transition sm:flex-none sm:px-8 ${
                          selected
                            ? 'border-route-teal bg-route-teal/5 text-route-teal'
                            : 'border-black/10 text-asphalt/70 hover:border-route-teal/40'
                        }`}
                      >
                        <input
                          type="radio"
                          name="vehicle-ac"
                          value={o.key}
                          checked={selected}
                          onChange={() => setAcChoice(o.key)}
                          className="h-4 w-4 accent-route-teal"
                        />
                        {o.label}
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            )}

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Pickup location">
                <input value={pickup} onChange={(e) => setPickup(e.target.value)} className="ntt-input" required />
              </Field>
              <Field label="Destination">
                <input value={drop} onChange={(e) => setDrop(e.target.value)} className="ntt-input" />
              </Field>
              <Field label="Date">
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="ntt-input" />
              </Field>
              <Field label="Approx. group size">
                <input type="number" min="1" value={groupSize} onChange={(e) => setGroupSize(e.target.value)} placeholder="e.g. 25" className="ntt-input" />
              </Field>
              <Field label="Full name">
                <input value={name} onChange={(e) => setName(e.target.value)} className="ntt-input" required />
              </Field>
              <Field label="Phone number">
                <input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" className="ntt-input" required />
              </Field>
              <Field label="Email (optional)">
                <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" className="ntt-input" />
              </Field>
              <Field label="Notes">
                <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Trip purpose, timing, etc." className="ntt-input" />
              </Field>
            </div>

            {error && <p className="mt-4 text-sm font-medium text-amber-dark">{error}</p>}

            <div className="mt-6 flex justify-center">
              <button
                type="submit"
                disabled={submitting}
                className="focus-ring w-full rounded-full bg-amber px-12 py-4 text-center font-display text-base font-bold uppercase tracking-wide text-white transition hover:bg-amber-dark disabled:opacity-60 sm:w-auto"
              >
                {submitting ? 'Sending…' : 'Request a Quote'}
              </button>
            </div>
          </form>
        )}
      </div>

      <Footer />

    </main>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-asphalt/50">{label}</span>
      {children}
    </label>
  );
}
