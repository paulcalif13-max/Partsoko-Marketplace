'use client';

import { useState } from 'react';
import Link from 'next/link';
import { REQUEST_TYPES, PRIVACY_CONFIG } from '@/lib/privacy';

export default function PrivacyRequestPage() {
  const [requestType, setRequestType] = useState<string>(REQUEST_TYPES[0].id);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [details, setDetails] = useState('');
  const [ack, setAck] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState<{ reference: string; respondBy: string; days: number } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/privacy/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestType, name, email, phone, details }),
      });
      const data = await res.json();
      if (res.ok) setDone(data);
      else setError(data.message || 'Something went wrong.');
    } catch {
      setError(`Could not reach the server. Please email ${PRIVACY_CONFIG.privacyEmail}.`);
    } finally {
      setLoading(false);
    }
  };

  const input = 'w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-primary outline-none';

  return (
    <div className="bg-surface min-h-[80vh] py-16">
      <div className="max-w-xl mx-auto px-4">
        <div className="bg-white rounded-3xl p-8 shadow-soft border border-gray-100">
          <h1 className="text-2xl font-extrabold text-brandDark mb-2">Privacy requests</h1>
          <p className="text-sm text-gray-600 mb-6">
            Use this form to exercise your rights under the Data Protection Act, 2019: access, correction, deletion,
            portability, objection, restriction, withdrawing consent, or making a complaint. See our{' '}
            <Link href="/privacy" className="underline font-semibold">Privacy Policy</Link>.
          </p>

          {done ? (
            <div role="status" className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-900">
              <p className="font-bold mb-1">Request received — reference {done.reference}</p>
              <p>We will respond within {done.days} days (by {done.respondBy}). A confirmation has been sent to your email.</p>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
              <div>
                <label htmlFor="type" className="block text-xs font-bold text-gray-700 mb-1">What would you like to do?</label>
                <select id="type" value={requestType} onChange={e => setRequestType(e.target.value)} className={input}>
                  {REQUEST_TYPES.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="name" className="block text-xs font-bold text-gray-700 mb-1">Full name</label>
                <input id="name" required value={name} onChange={e => setName(e.target.value)} className={input} />
              </div>
              <div>
                <label htmlFor="email" className="block text-xs font-bold text-gray-700 mb-1">Email (use the one on your account)</label>
                <input id="email" required type="email" value={email} onChange={e => setEmail(e.target.value)} className={input} />
              </div>
              <div>
                <label htmlFor="phone" className="block text-xs font-bold text-gray-700 mb-1">Phone (optional)</label>
                <input id="phone" value={phone} onChange={e => setPhone(e.target.value)} className={input} />
              </div>
              <div>
                <label htmlFor="details" className="block text-xs font-bold text-gray-700 mb-1">Details (optional)</label>
                <textarea id="details" rows={4} value={details} onChange={e => setDetails(e.target.value)} className={input}
                  placeholder="Tell us what you need. Please do not include passwords or payment card numbers." />
              </div>
              <label className="flex items-start gap-2 text-xs text-gray-700 cursor-pointer">
                <input type="checkbox" required checked={ack} onChange={e => setAck(e.target.checked)} className="mt-0.5 h-4 w-4" />
                <span>I understand PARTSOKO will use these details only to verify my identity and handle this request, and may contact me to confirm who I am.</span>
              </label>
              <button type="submit" disabled={loading || !ack}
                className="w-full bg-primary text-white py-3 rounded-lg font-bold text-sm disabled:opacity-50">
                {loading ? 'Sending…' : 'Submit request'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
