import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, MessageCircle, Phone } from 'lucide-react';
import {
  apiRequest,
  buildMailtoUrl,
  buildWhatsAppUrl,
  type HolidayPackage,
  type SiteSettings,
  type TravelService,
} from './lib.ts';

interface QuoteResponse {
  inquiry: {
    id: string;
    reference: string;
    name: string;
    interest: string;
    travellers: number;
    status: string;
  };
}

export function QuoteForm({
  settings,
  packages,
  services,
  initialInterest = '',
  compact = false,
}: {
  settings: SiteSettings;
  packages: HolidayPackage[];
  services: TravelService[];
  initialInterest?: string;
  compact?: boolean;
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [interest, setInterest] = useState(initialInterest);
  const [travelDate, setTravelDate] = useState('');
  const [travellers, setTravellers] = useState('2');
  const [notes, setNotes] = useState('');
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState<QuoteResponse['inquiry'] | null>(null);

  useEffect(() => {
    if (initialInterest) {
      setInterest(initialInterest);
    }
  }, [initialInterest]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^\+?[\d\s()-]{8,22}$/.test(phone.trim())) {
      setError('Please enter a valid 10-digit phone or WhatsApp number.');
      return;
    }
    const count = Number(travellers);
    if (!Number.isInteger(count) || count < 1 || count > 200) {
      setError('Traveller count must be between 1 and 200.');
      return;
    }
    if (!consent) {
      setError(`Please tick the confirmation box so ${settings.ownerName} can contact you.`);
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiRequest<QuoteResponse>('/api/inquiries', {
        method: 'POST',
        body: {
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          interest: interest.trim(),
          travelDate: travelDate.trim(),
          travellers: count,
          notes: notes.trim(),
          consent: true,
          website,
        },
      });
      setSubmitted(data.inquiry);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send inquiry right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const quickWhatsAppText = [
    `Hello ${settings.ownerName}, I'd like a personal quote from ABSM Holidays.`,
    interest ? `Destination / Service: ${interest}` : '',
    travelDate ? `Preferred travel month/date: ${travelDate}` : '',
    `Travellers: ${travellers || 2}`,
    notes ? `Notes: ${notes}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  if (submitted) {
    return (
      <div className="form-card" role="status" aria-live="polite">
        <div className="alert alert-success" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <CheckCircle2 size={22} />
            <strong>Inquiry saved for {settings.ownerName}</strong>
          </div>
          <p style={{ margin: 0 }}>
            Reference <strong>{submitted.reference}</strong> has been logged directly into the ABSM
            Holidays owner inbox.
            {submitted.interest ? ` Focus: ${submitted.interest}.` : ''}
          </p>
        </div>

        <p style={{ marginTop: 0, color: 'var(--body)' }}>
          {settings.responsePromise} Need to speak sooner? Reach {settings.ownerName} directly
          below:
        </p>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
          <a
            href={buildWhatsAppUrl(settings.whatsappNumber, quickWhatsAppText)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-olive btn-sm"
          >
            <MessageCircle size={16} />
            <span>Continue on WhatsApp</span>
          </a>
          <a href={`tel:${settings.phoneHref}`} className="btn btn-outline btn-sm">
            <Phone size={16} />
            <span>Call {settings.phoneDisplay}</span>
          </a>
          <a
            href={buildMailtoUrl(
              settings.email,
              `Personal quote (${submitted.reference}): ${submitted.interest || 'Holiday planning'}`,
              quickWhatsAppText,
            )}
            className="btn btn-outline btn-sm"
          >
            <Mail size={16} />
            <span>Email draft</span>
          </a>
        </div>

        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => {
            setSubmitted(null);
            setNotes('');
          }}
        >
          Send another enquiry
        </button>
      </div>
    );
  }

  return (
    <form className="form-card" onSubmit={handleSubmit} noValidate>
      {!compact && (
        <div style={{ marginBottom: 22 }}>
          <h2 className="section-title" style={{ fontSize: '1.5rem', marginBottom: 6 }}>
            Request a personal quote
          </h2>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.9375rem' }}>
            Every request goes straight to {settings.ownerName}. No automated calls or spam.
          </p>
        </div>
      )}

      {error && (
        <div className="alert alert-error" role="alert" style={{ marginBottom: 18 }}>
          {error}
        </div>
      )}

      <div className="form-grid-2" style={{ marginBottom: 16 }}>
        <div className="field-group">
          <label htmlFor="inq-name" className="field-label">
            Your full name *
          </label>
          <input
            id="inq-name"
            type="text"
            className="field-control"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Aarav Mehta"
            required
          />
        </div>

        <div className="field-group">
          <label htmlFor="inq-phone" className="field-label">
            Phone or WhatsApp number *
          </label>
          <input
            id="inq-phone"
            type="tel"
            className="field-control"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98..."
            required
          />
        </div>
      </div>

      <div className="form-grid-2" style={{ marginBottom: 16 }}>
        <div className="field-group">
          <label htmlFor="inq-email" className="field-label">
            Email address (optional)
          </label>
          <input
            id="inq-email"
            type="email"
            className="field-control"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </div>

        <div className="field-group">
          <label htmlFor="inq-interest" className="field-label">
            Destination or travel service
          </label>
          <input
            id="inq-interest"
            type="text"
            list="absm-interest-options"
            className="field-control"
            value={interest}
            onChange={(e) => setInterest(e.target.value)}
            placeholder="e.g. Kerala, Japan, Visa & Forex"
          />
          <datalist id="absm-interest-options">
            {packages.map((p) => (
              <option key={p.id} value={p.destination} />
            ))}
            {services.map((s) => (
              <option key={s.id} value={s.name} />
            ))}
          </datalist>
        </div>
      </div>

      <div className="form-grid-2" style={{ marginBottom: 16 }}>
        <div className="field-group">
          <label htmlFor="inq-date" className="field-label">
            Preferred travel date / month (optional)
          </label>
          <input
            id="inq-date"
            type="text"
            className="field-control"
            value={travelDate}
            onChange={(e) => setTravelDate(e.target.value)}
            placeholder="e.g. May 2027 or 12 Nov"
          />
        </div>

        <div className="field-group">
          <label htmlFor="inq-travellers" className="field-label">
            Number of travellers
          </label>
          <input
            id="inq-travellers"
            type="number"
            min={1}
            max={200}
            className="field-control"
            value={travellers}
            onChange={(e) => setTravellers(e.target.value)}
          />
        </div>
      </div>

      <div className="field-group" style={{ marginBottom: 16 }}>
        <label htmlFor="inq-notes" className="field-label">
          Trip preferences or notes (optional)
        </label>
        <textarea
          id="inq-notes"
          rows={3}
          className="field-control"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Departure city, preferred hotel style, senior or family pacing, flight or visa help needed..."
        />
      </div>

      <div className="sr-only" aria-hidden="true">
        <label htmlFor="inq-website">Website</label>
        <input
          id="inq-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <label className="consent-row" style={{ marginBottom: 20 }}>
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>
          I agree for {settings.ownerName} ({settings.businessName}) to contact me by phone,
          WhatsApp or email regarding this travel enquiry.
        </span>
      </label>

      <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Sending enquiry...' : 'Send personal quote request'}
        </button>
        <a
          href={buildWhatsAppUrl(settings.whatsappNumber, quickWhatsAppText)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-outline"
        >
          <MessageCircle size={17} />
          <span>Ask via WhatsApp instead</span>
        </a>
      </div>
    </form>
  );
}
