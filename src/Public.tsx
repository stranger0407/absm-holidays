import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Heart,
  Info,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  Shield,
  SlidersHorizontal,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { ContactBanner, PackageCard, ServiceIcon } from './components.tsx';
import {
  buildMailtoUrl,
  buildShortlistWhatsAppText,
  buildWhatsAppUrl,
  formatDuration,
  type BootstrapPayload,
  type HolidayPackage,
  type TravelMood,
} from './lib.ts';
import { QuoteForm } from './QuoteForm.tsx';

const HERO_TOUR_TYPES = [
  { id: 'family', label: 'Family Tour', color: '#f00f57' },
  { id: 'group', label: 'Group Tour', color: '#da1b12' },
  { id: 'honeymoon', label: 'Honeymoon Tour', color: '#319305' },
  { id: 'corporate', label: 'Corporate Tour', color: '#0453b8' },
  { id: 'education', label: 'Education Tour', color: '#fc6d05' },
  { id: 'customize', label: 'Customize Tour', color: '#9e1e99' },
] as const;

type HeroTourId = (typeof HERO_TOUR_TYPES)[number]['id'];

function TourBadgeIcon({ id }: { id: HeroTourId }) {
  const halo = {
    stroke: 'var(--bg)',
    strokeWidth: 2.3,
    strokeLinejoin: 'round' as const,
    strokeLinecap: 'round' as const,
    paintOrder: 'stroke fill' as const,
  };

  switch (id) {
    case 'family':
      return (
        <svg viewBox="0 0 44 30" width="40" height="27" fill="none" aria-hidden="true">
          <g fill="currentColor" {...halo}>
            <circle cx="9.5" cy="5.5" r="3" />
            <path d="M4.5 13.5 C4.5 10.8 6.7 9.5 9.5 9.5 C12.3 9.5 14.5 10.8 14.5 13.5 L13.8 20.5 H12.4 V28 H6.6 V20.5 H5.2 Z" />
            <circle cx="34.5" cy="5.5" r="3" />
            <path d="M29.5 13.5 C29.5 10.8 31.7 9.5 34.5 9.5 C37.3 9.5 39.5 10.8 39.5 13.5 L38.8 20.5 H37.4 V28 H31.6 V20.5 H30.2 Z" />
            <circle cx="22" cy="10.2" r="2.5" />
            <path d="M17.2 15.2 C17.8 13.8 19.6 13.4 22 13.4 C24.4 13.4 26.2 13.8 26.8 15.2 L25.8 20.8 H24.5 V28 H19.5 V20.8 H18.2 Z" />
          </g>
        </svg>
      );
    case 'group':
      return (
        <svg viewBox="0 0 44 28" width="38" height="24" fill="none" aria-hidden="true">
          <g fill="currentColor" {...halo}>
            <circle cx="11" cy="8.2" r="3.5" />
            <path d="M4 23.5 C4 17.8 7 14 11 14 C15 14 18 17.8 18 23.5 Z" />
            <circle cx="33" cy="8.2" r="3.5" />
            <path d="M26 23.5 C26 17.8 29 14 33 14 C37 14 40 17.8 40 23.5 Z" />
            <circle cx="22" cy="6.5" r="4.2" />
            <path d="M13 25.5 C13 18.2 17 13.5 22 13.5 C27 13.5 31 18.2 31 25.5 Z" />
          </g>
        </svg>
      );
    case 'honeymoon':
      return (
        <svg viewBox="0 0 36 30" width="32" height="27" fill="none" aria-hidden="true">
          <path
            d="M18 26.5 C18 26.5 4.5 18.5 4.5 9.8 C4.5 5.6 7.8 2.8 11.6 2.8 C14.4 2.8 16.7 4.4 18 6.6 C19.3 4.4 21.6 2.8 24.4 2.8 C28.2 2.8 31.5 5.6 31.5 9.8 C31.5 18.5 18 26.5 18 26.5 Z"
            fill="var(--bg)"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'corporate':
      return (
        <svg viewBox="0 0 36 30" width="32" height="27" fill="none" aria-hidden="true">
          <path
            d="M13.2 8.5 V5.8 C13.2 4.3 14.3 3.4 15.8 3.4 H20.2 C21.7 3.4 22.8 4.3 22.8 5.8 V8.5"
            stroke="var(--bg)"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M13.2 8.5 V5.8 C13.2 4.3 14.3 3.4 15.8 3.4 H20.2 C21.7 3.4 22.8 4.3 22.8 5.8 V8.5"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <rect x="4" y="8" width="28" height="19" rx="3" fill="currentColor" {...halo} />
          <path
            d="M4.8 14.2 Q18 18 31.2 14.2"
            stroke="var(--bg)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <rect x="15.5" y="13.5" width="5" height="4" rx="1" fill="var(--bg)" />
          <rect x="16.8" y="14.5" width="2.4" height="2" rx="0.4" fill="currentColor" />
        </svg>
      );
    case 'education':
      return (
        <svg viewBox="0 0 40 30" width="36" height="27" fill="none" aria-hidden="true">
          <g fill="currentColor" {...halo}>
            <path d="M20 3.5 L36.5 10.5 L20 17.5 L3.5 10.5 Z" />
            <path d="M10.5 15.2 V21.8 C10.5 24.4 14.8 26.2 20 26.2 C25.2 26.2 29.5 24.4 29.5 21.8 V15.2 L20 19.2 Z" />
          </g>
          <path d="M7 12.2 V21.8" stroke="var(--bg)" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M7 12.2 V21.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle
            cx="7"
            cy="22.8"
            r="2.2"
            fill="currentColor"
            stroke="var(--bg)"
            strokeWidth="1.2"
          />
        </svg>
      );
    case 'customize':
      return (
        <svg viewBox="0 0 38 28" width="34" height="25" fill="none" aria-hidden="true">
          <g stroke="var(--bg)" strokeWidth="5.2" strokeLinecap="round">
            <line x1="5" y1="6" x2="33" y2="6" />
            <line x1="5" y1="14" x2="33" y2="14" />
            <line x1="5" y1="22" x2="33" y2="22" />
          </g>
          <g stroke="currentColor" strokeWidth="2.8" strokeLinecap="round">
            <line x1="5" y1="6" x2="33" y2="6" />
            <line x1="5" y1="14" x2="33" y2="14" />
            <line x1="5" y1="22" x2="33" y2="22" />
          </g>
          <circle cx="26" cy="6" r="3.6" fill="var(--bg)" stroke="currentColor" strokeWidth="2.4" />
          <circle
            cx="12"
            cy="14"
            r="3.6"
            fill="var(--bg)"
            stroke="currentColor"
            strokeWidth="2.4"
          />
          <circle
            cx="21"
            cy="22"
            r="3.6"
            fill="var(--bg)"
            stroke="currentColor"
            strokeWidth="2.4"
          />
        </svg>
      );
  }
}

function matchesMoodFilter(pkg: HolidayPackage, moodParam: string, moods: TravelMood[]): boolean {
  if (!moodParam) return true;
  const group = moods.find(
    (m) =>
      m.id.toLowerCase() === moodParam.toLowerCase() ||
      m.label.toLowerCase() === moodParam.toLowerCase(),
  );
  if (group) {
    return group.styles.includes(pkg.style);
  }
  return pkg.style.toLowerCase() === moodParam.toLowerCase();
}

export function HomePage({
  data,
  savedIds,
  isSaved,
  toggleSaved,
}: {
  data: BootstrapPayload;
  savedIds: string[];
  isSaved: (id: string) => boolean;
  toggleSaved: (id: string) => void;
}) {
  const { settings, packages, services, moods } = data;
  const navigate = useNavigate();

  const [finderTab, setFinderTab] = useState<'Domestic' | 'International'>('Domestic');
  const [finderQuery, setFinderQuery] = useState('');
  const [finderDuration, setFinderDuration] = useState('any');
  const [collectionTab, setCollectionTab] = useState<'Domestic' | 'International'>('Domestic');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const domesticAll = useMemo(() => packages.filter((p) => p.category === 'Domestic'), [packages]);
  const internationalAll = useMemo(
    () => packages.filter((p) => p.category === 'International'),
    [packages],
  );

  const finderSuggestions = useMemo(
    () => (finderTab === 'Domestic' ? domesticAll : internationalAll),
    [finderTab, domesticAll, internationalAll],
  );

  const featuredForTab = useMemo(() => {
    const pool = collectionTab === 'Domestic' ? domesticAll : internationalAll;
    const featured = pool.filter((p) => p.featured);
    const rest = pool.filter((p) => !p.featured);
    return [...featured, ...rest].slice(0, 4);
  }, [collectionTab, domesticAll, internationalAll]);

  const savedPublished = useMemo(
    () => packages.filter((p) => savedIds.includes(p.id)),
    [packages, savedIds],
  );

  const handleFinderSubmit = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set('category', finderTab);
    if (finderQuery.trim()) params.set('q', finderQuery.trim());
    if (finderDuration !== 'any') params.set('duration', finderDuration);
    navigate(`/destinations?${params.toString()}`);
  };

  const faqs = [
    {
      q: 'Why do itineraries show routes and durations instead of instant checkout prices?',
      a: 'Airfares, hotel categories, and seasonal availability change weekly. Sharing your dates lets Sarfaraj quote exact live options for your group.',
    },
    {
      q: 'Can we adjust the pace, hotels, or departure city?',
      a: 'Yes. Every itinerary here is a starting point—we routinely adjust hotel categories, add rest days for elders, or arrange departures from your preferred city.',
    },
    {
      q: 'Can we book flights, rail tickets, visas, passports, or insurance separately?',
      a: 'Yes. Any service on our Travel Services desk can be requested on its own or combined with a holiday package.',
    },
    {
      q: 'How quickly will I hear back after sending an enquiry?',
      a: `Every enquiry goes directly to ${settings.ownerName}, with a personal reply on phone or WhatsApp typically within a few working hours.`,
    },
  ];

  return (
    <>
      <section className="hero-section">
        <div className="container">
          <div className="hero-grid">
            <div className="hero-copy">
              <p className="overline">{settings.heroOverline}</p>
              <h1 className="hero-headline">
                Holidays, planned
                <br />
                <em>around you</em>
                <span className="hero-headline-region">
                  <span className="hero-region-wrap">
                    <span>India &amp; International</span>
                    <svg
                      className="hero-flight-trail"
                      viewBox="0 0 140 72"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        fill="currentColor"
                        d="M2 68 C42 62 74 49 102 28 L104.5 31 C75 53 42 65 2 68 Z"
                      />
                      <g transform="translate(117 19) rotate(-32) scale(1.22)">
                        <path
                          fill="currentColor"
                          d="M14 0 C14 1.6 11.5 2.4 8 2.4 L3 2.4 L-3.2 12.8 L-6.8 12.8 L-2 2.4 L-8 1.9 L-12 6.8 L-14.3 6.8 L-11.5 0 L-14.3 -6.8 L-12 -6.8 L-8 -1.9 L-2 -2.4 L-6.8 -12.8 L-3.2 -12.8 L3 -2.4 L8 -2.4 C11.5 -2.4 14 -1.6 14 0 Z"
                        />
                      </g>
                    </svg>
                  </span>
                </span>
              </h1>
              <p className="hero-intro-quote">
                From breathtaking destinations across India to extraordinary journeys around the
                world, we turn your travel dreams into unforgettable experiences with{' '}
                <strong className="hero-intro-brand">ABSM Holidays !!!</strong>
              </p>

              <div className="hero-tour-badges" aria-label="Tour types we plan">
                {HERO_TOUR_TYPES.map((tour, index) => (
                  <Link
                    key={tour.id}
                    to={`/contact?interest=${encodeURIComponent(tour.label)}`}
                    className="hero-tour-badge"
                    style={{ color: tour.color }}
                  >
                    <span className="hero-tour-badge-icon">
                      <TourBadgeIcon id={tour.id} />
                    </span>
                    <span className="hero-tour-badge-pill">
                      <svg
                        className={`hero-tour-badge-brush${index % 2 === 1 ? ' is-flipped' : ''}`}
                        viewBox="0 0 220 76"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        <path
                          fill="currentColor"
                          d="M28 7 C74 3 146 3 192 7 C202 8 209 10 212 13 L205 15 L215 19 L208 22 L217 26 L210 30 L218 35 L211 39 L217 44 L209 48 L215 53 L207 57 L212 62 C206 67 198 69 188 70 C142 73 78 73 32 70 C20 69 12 67 8 63 L14 59 L5 55 L11 50 L3 45 L10 40 L2 35 L10 30 L3 25 L12 21 L6 16 L14 13 C17 10 21 8 28 7 Z"
                        />
                      </svg>
                      <span className="hero-tour-badge-label">{tour.label}</span>
                    </span>
                  </Link>
                ))}
              </div>

              <svg
                className="hero-blue-wave"
                viewBox="0 0 420 18"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  fill="currentColor"
                  d="M2 14 C72 3 162 2 246 8 C316 12.5 370 3.5 418 10.5 C370 10.5 316 17.5 246 14.5 C162 10.5 72 11 2 14 Z"
                />
              </svg>

              <div className="hero-actions">
                <Link to="/destinations" className="btn btn-primary">
                  <span>Explore holidays</span>
                  <ArrowRight size={18} />
                </Link>
                <a href={`tel:${settings.phoneHref}`} className="btn btn-outline">
                  <Phone size={18} />
                  <span>Talk to {settings.ownerName.split(' ')[0]}</span>
                </a>
              </div>

              <div className="hero-phone-note">
                <span>Direct:</span>
                <a
                  href={`tel:${settings.phoneHref}`}
                  style={{ fontWeight: 600, color: 'var(--ink)' }}
                >
                  {settings.phoneDisplay}
                </a>
                <span>·</span>
                <a
                  href={buildMailtoUrl(settings.email, 'Holiday enquiry — ABSM Holidays')}
                  style={{ fontWeight: 500, color: 'var(--ink)' }}
                >
                  {settings.email}
                </a>
              </div>
            </div>

            <div className="hero-visual">
              <Link to="/package/kashmir" className="hero-main-frame">
                <img
                  src="/images/kashmir.webp"
                  alt="Kashmir valley, Dal Lake shikaras and snow-dusted mountains — illustrative editorial landscape"
                />
              </Link>
              <Link to="/package/kashmir" className="hero-location-caption">
                <strong>Kashmir</strong> · Srinagar → Gulmarg → Pahalgam · 6 days
              </Link>

              <Link
                to="/package/japan"
                className="hero-postcard"
                aria-label="View Japan 8-day itinerary"
              >
                <img
                  src="/images/japan.webp"
                  alt="Japan Mount Fuji scenery — illustrative editorial postcard"
                />
                <div className="hero-postcard-caption">
                  <strong>Japan</strong>
                  <span>Tokyo → Kyoto → Osaka</span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section-band section-warm">
        <div className="container">
          <div className="finder-card">
            <div className="finder-top">
              <div>
                <p className="overline" style={{ marginBottom: 4 }}>
                  Holiday finder
                </p>
                <h2 className="section-title">Where would you like to go?</h2>
              </div>

              <div className="tab-group" role="tablist" aria-label="Choose region">
                <button
                  type="button"
                  role="tab"
                  aria-selected={finderTab === 'Domestic'}
                  className={`tab-btn${finderTab === 'Domestic' ? ' active' : ''}`}
                  onClick={() => setFinderTab('Domestic')}
                >
                  <span>Within India</span>
                  <span className="tab-count">{domesticAll.length}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={finderTab === 'International'}
                  className={`tab-btn${finderTab === 'International' ? ' active' : ''}`}
                  onClick={() => setFinderTab('International')}
                >
                  <span>International</span>
                  <span className="tab-count">{internationalAll.length}</span>
                </button>
              </div>
            </div>

            <form className="finder-form" onSubmit={handleFinderSubmit}>
              <div className="field-group">
                <label htmlFor="finder-destination" className="field-label">
                  Destination or route
                </label>
                <input
                  id="finder-destination"
                  type="text"
                  list="finder-destination-list"
                  className="field-control"
                  value={finderQuery}
                  onChange={(e) => setFinderQuery(e.target.value)}
                  placeholder={
                    finderTab === 'Domestic'
                      ? 'Search Kashmir, Munnar, Ladakh, Goa...'
                      : 'Search Dubai, Maldives, Japan, Baku...'
                  }
                />
                <datalist id="finder-destination-list">
                  {finderSuggestions.map((pkg) => (
                    <option key={pkg.id} value={pkg.destination} />
                  ))}
                </datalist>
              </div>

              <div className="field-group">
                <label htmlFor="finder-duration" className="field-label">
                  Trip length
                </label>
                <select
                  id="finder-duration"
                  className="field-control"
                  value={finderDuration}
                  onChange={(e) => setFinderDuration(e.target.value)}
                >
                  <option value="any">Any trip length</option>
                  <option value="short">Up to 5 days</option>
                  <option value="long">6 days and longer</option>
                </select>
              </div>

              <button type="submit" className="btn btn-primary finder-submit">
                <Search size={18} />
                <span>Find holidays</span>
              </button>
            </form>
          </div>

          <div className="trust-strip" aria-label="Planning highlights">
            <div className="trust-item">
              <UserCheck size={19} strokeWidth={1.8} className="trust-icon" />
              <div>
                <strong>Direct with {settings.ownerName}</strong>
                <span>Personal planning by phone or WhatsApp.</span>
              </div>
            </div>

            <div className="trust-item">
              <SlidersHorizontal size={19} strokeWidth={1.8} className="trust-icon" />
              <div>
                <strong>Flexible itineraries</strong>
                <span>Dates, stays, and pace tailored to you.</span>
              </div>
            </div>

            <div className="trust-item">
              <Shield size={19} strokeWidth={1.8} className="trust-icon" />
              <div>
                <strong>Clear inclusions</strong>
                <span>Stays, transfers, and exclusions upfront.</span>
              </div>
            </div>
          </div>

          {savedPublished.length > 0 && (
            <div className="shortlist-banner" role="region" aria-label="Saved shortlist reminder">
              <div className="shortlist-banner-copy">
                <Heart size={20} fill="currentColor" />
                <div>
                  <strong style={{ display: 'block' }}>
                    {savedPublished.length} saved{' '}
                    {savedPublished.length === 1 ? 'holiday' : 'holidays'} in your shortlist
                  </strong>
                  <p>{savedPublished.map((p) => p.destination).join(', ')}</p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <Link to="/destinations?saved=1" className="btn btn-primary btn-sm">
                  Open saved trips
                </Link>
                <a
                  href={buildWhatsAppUrl(
                    settings.whatsappNumber,
                    buildShortlistWhatsAppText(savedPublished, settings.ownerName),
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline btn-sm"
                  style={{ color: '#ffffff', borderColor: 'rgba(255,255,255,0.4)' }}
                >
                  Discuss on WhatsApp
                </a>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header-row">
            <div>
              <p className="overline">Curated circuits</p>
              <h2 className="section-title">Start with a destination.</h2>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div className="tab-group" role="tablist" aria-label="Featured holiday collections">
                <button
                  type="button"
                  role="tab"
                  aria-selected={collectionTab === 'Domestic'}
                  className={`tab-btn${collectionTab === 'Domestic' ? ' active' : ''}`}
                  onClick={() => setCollectionTab('Domestic')}
                >
                  <span>Within India</span>
                  <span className="tab-count">{domesticAll.length}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={collectionTab === 'International'}
                  className={`tab-btn${collectionTab === 'International' ? ' active' : ''}`}
                  onClick={() => setCollectionTab('International')}
                >
                  <span>International</span>
                  <span className="tab-count">{internationalAll.length}</span>
                </button>
              </div>

              <Link
                to={`/destinations?category=${collectionTab}`}
                className="btn btn-outline btn-sm"
              >
                <span>View all destinations</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          <div className="featured-grid">
            {featuredForTab.map((pkg) => (
              <PackageCard
                key={pkg.id}
                pkg={pkg}
                saved={isSaved(pkg.id)}
                onToggleSave={toggleSaved}
              />
            ))}
          </div>
        </div>
      </section>

      <hr className="divider" />

      <section className="section-band">
        <div className="container">
          <div className="section-header-row">
            <div>
              <p className="overline">Travel mood</p>
              <h2 className="section-title">Choose how you want to spend your days.</h2>
            </div>
            <Link to="/destinations" className="btn btn-outline btn-sm">
              Browse all {packages.length} itineraries
            </Link>
          </div>

          <div className="mood-grid">
            {moods.map((mood) => (
              <Link
                key={mood.id}
                to={`/destinations?mood=${encodeURIComponent(mood.id)}`}
                className="mood-card"
              >
                <img
                  src={mood.image}
                  alt={`${mood.label} — illustrative landscape`}
                  loading="lazy"
                />
                <div className="mood-card-body">
                  <div>
                    <h3>{mood.label}</h3>
                    <p>{mood.caption}</p>
                  </div>
                  <ArrowRight size={18} style={{ flexShrink: 0, color: 'var(--accent)' }} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-warm">
        <div className="container">
          <div className="section-header-row">
            <div>
              <p className="overline">Travel desk</p>
              <h2 className="section-title">The rest of your travel, sorted.</h2>
            </div>
            <Link to="/services" className="btn btn-outline btn-sm">
              <span>All {services.length} services</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="services-compact-grid">
            {services.map((svc) => (
              <Link key={svc.id} to={`/service/${svc.id}`} className="service-compact-card">
                <div className="service-compact-top">
                  <div className="service-icon-box">
                    <ServiceIcon name={svc.icon} size={20} />
                  </div>
                  <ArrowRight size={16} className="service-compact-arrow" />
                </div>
                <h3>{svc.name}</h3>
                <p>{svc.subtitle}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="owner-intro-grid">
            <div className="owner-photo-frame">
              <img
                src="/images/about-planning.webp"
                alt="Dal Lake wooden shikara boats and snowy mountains — illustrative photograph"
                loading="lazy"
              />
            </div>

            <div>
              <p className="overline">Planned personally</p>
              <h2 className="editorial-title" style={{ marginBottom: 14 }}>
                Speak directly with {settings.ownerName}.
              </h2>
              <p style={{ marginTop: 0, fontSize: '1.0625rem' }}>{settings.ownerStory}</p>
              <p style={{ color: 'var(--muted)', marginBottom: 22 }}>{settings.responsePromise}</p>

              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <Link to="/about" className="btn btn-outline">
                  How planning works
                </Link>
                <a href={`tel:${settings.phoneHref}`} className="btn btn-olive">
                  <Phone size={17} />
                  <span>Call {settings.phoneDisplay}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <hr className="divider" />

      <section className="section-band">
        <div className="container" style={{ maxWidth: '880px' }}>
          <p className="overline">FAQs</p>
          <h2 className="section-title" style={{ marginBottom: 20 }}>
            Common questions before you enquire.
          </h2>

          <div className="faq-list">
            {faqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="faq-item">
                  <button
                    type="button"
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                  >
                    <span>{item.q}</span>
                    {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </button>
                  {isOpen && <div className="faq-panel">{item.a}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <ContactBanner settings={settings} />
    </>
  );
}

export function DestinationsPage({
  data,
  savedIds,
  isSaved,
  toggleSaved,
}: {
  data: BootstrapPayload;
  savedIds: string[];
  isSaved: (id: string) => boolean;
  toggleSaved: (id: string) => void;
}) {
  const { packages, styles, moods, settings } = data;
  const [searchParams, setSearchParams] = useSearchParams();

  const categoryParam = searchParams.get('category') || 'All';
  const qParam = searchParams.get('q') || '';
  const moodParam = searchParams.get('mood') || '';
  const durationParam = searchParams.get('duration') || 'any';
  const savedParam = searchParams.get('saved') === '1';
  const sortParam = searchParams.get('sort') || 'recommended';

  const [queryInput, setQueryInput] = useState(qParam);
  useEffect(() => {
    setQueryInput(qParam);
  }, [qParam]);

  const updateParam = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    for (const [key, val] of Object.entries(patch)) {
      if (!val || val === 'All' || val === 'any' || (key === 'sort' && val === 'recommended')) {
        next.delete(key);
      } else {
        next.set(key, val);
      }
    }
    setSearchParams(next, { replace: false });
  };

  const filtered = useMemo(() => {
    const q = qParam.trim().toLowerCase();
    const list = packages.filter((pkg) => {
      if (categoryParam === 'Domestic' && pkg.category !== 'Domestic') return false;
      if (categoryParam === 'International' && pkg.category !== 'International') return false;
      if (savedParam && !savedIds.includes(pkg.id)) return false;
      if (durationParam === 'short' && pkg.days > 5) return false;
      if (durationParam === 'long' && pkg.days < 6) return false;
      if (moodParam && !matchesMoodFilter(pkg, moodParam, moods)) return false;
      if (q) {
        const hay = `${pkg.destination} ${pkg.title} ${pkg.route} ${pkg.style}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortParam === 'az') {
      sorted.sort((a, b) => a.destination.localeCompare(b.destination));
    } else if (sortParam === 'shortest') {
      sorted.sort((a, b) => a.days - b.days || a.destination.localeCompare(b.destination));
    } else {
      sorted.sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return a.sortOrder - b.sortOrder;
      });
    }
    return sorted;
  }, [
    packages,
    categoryParam,
    qParam,
    moodParam,
    durationParam,
    savedParam,
    sortParam,
    savedIds,
    moods,
  ]);

  const savedPublished = useMemo(
    () => packages.filter((p) => savedIds.includes(p.id)),
    [packages, savedIds],
  );

  const clearAllFilters = () => {
    setQueryInput('');
    setSearchParams(new URLSearchParams());
  };

  return (
    <>
      <section className="page-header">
        <div className="container">
          <div className="page-header-row">
            <div>
              <h1 className="page-header-title">
                {savedParam
                  ? 'Saved holidays'
                  : categoryParam === 'Domestic'
                    ? 'India holidays'
                    : categoryParam === 'International'
                      ? 'International holidays'
                      : 'All holiday destinations'}
              </h1>
              <p className="page-header-sub">
                {savedParam
                  ? 'Your browser shortlist — share with Sarfaraj on WhatsApp when ready.'
                  : 'Compare routes and durations, save favourites, or request a tailored quote.'}
              </p>
            </div>

            {savedParam && savedPublished.length > 0 && (
              <a
                href={buildWhatsAppUrl(
                  settings.whatsappNumber,
                  buildShortlistWhatsAppText(savedPublished, settings.ownerName),
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-olive btn-sm"
              >
                <MessageCircle size={17} />
                <span>Discuss my shortlist</span>
              </a>
            )}
          </div>
        </div>
      </section>

      <section className="page-body">
        <div className="container">
          <div className="filters-panel">
            <div className="filters-row">
              <div className="filter-controls" role="group" aria-label="Filter by region">
                <button
                  type="button"
                  className={`pill-btn${categoryParam === 'All' && !savedParam ? ' active' : ''}`}
                  onClick={() => updateParam({ category: 'All', saved: null })}
                >
                  All ({packages.length})
                </button>
                <button
                  type="button"
                  className={`pill-btn${categoryParam === 'Domestic' ? ' active' : ''}`}
                  onClick={() => updateParam({ category: 'Domestic' })}
                >
                  India ({packages.filter((p) => p.category === 'Domestic').length})
                </button>
                <button
                  type="button"
                  className={`pill-btn${categoryParam === 'International' ? ' active' : ''}`}
                  onClick={() => updateParam({ category: 'International' })}
                >
                  International ({packages.filter((p) => p.category === 'International').length})
                </button>
                <button
                  type="button"
                  className={`pill-btn${savedParam ? ' active' : ''}`}
                  aria-pressed={savedParam}
                  onClick={() => updateParam({ saved: savedParam ? null : '1' })}
                >
                  <Heart size={15} fill={savedParam ? 'currentColor' : 'none'} />
                  <span>Saved only ({savedPublished.length})</span>
                </button>
              </div>

              <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--ink)' }}>
                Showing {filtered.length} {filtered.length === 1 ? 'itinerary' : 'itineraries'}
              </div>
            </div>

            <div className="filters-row">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateParam({ q: queryInput.trim() || null });
                }}
                style={{ display: 'flex', gap: 8, flex: '1 1 260px', maxWidth: '420px' }}
              >
                <label htmlFor="cat-search" className="sr-only">
                  Search destination, title or route
                </label>
                <input
                  id="cat-search"
                  type="search"
                  className="field-control"
                  value={queryInput}
                  onChange={(e) => {
                    setQueryInput(e.target.value);
                    updateParam({ q: e.target.value.trim() || null });
                  }}
                  placeholder="Search destination, city or route (e.g. Munnar)..."
                />
              </form>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                <div>
                  <label htmlFor="cat-mood" className="sr-only">
                    Travel style
                  </label>
                  <select
                    id="cat-mood"
                    className="field-control"
                    value={moodParam}
                    onChange={(e) => updateParam({ mood: e.target.value || null })}
                  >
                    <option value="">All travel styles</option>
                    <optgroup label="Curated moods">
                      {moods.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.label}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Exact styles">
                      {styles.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>

                <div>
                  <label htmlFor="cat-duration" className="sr-only">
                    Duration
                  </label>
                  <select
                    id="cat-duration"
                    className="field-control"
                    value={durationParam}
                    onChange={(e) => updateParam({ duration: e.target.value })}
                  >
                    <option value="any">Any duration</option>
                    <option value="short">Up to 5 days</option>
                    <option value="long">6 days and longer</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="cat-sort" className="sr-only">
                    Sort by
                  </label>
                  <select
                    id="cat-sort"
                    className="field-control"
                    value={sortParam}
                    onChange={(e) => updateParam({ sort: e.target.value })}
                  >
                    <option value="recommended">Recommended</option>
                    <option value="az">Destination A–Z</option>
                    <option value="shortest">Shortest duration</option>
                  </select>
                </div>

                {(categoryParam !== 'All' ||
                  qParam ||
                  moodParam ||
                  durationParam !== 'any' ||
                  savedParam) && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={clearAllFilters}
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="empty-state">
              <h2 className="section-title" style={{ fontSize: '1.5rem', marginBottom: 10 }}>
                {savedParam ? 'No saved trips match right now' : 'No holidays match those filters'}
              </h2>
              <p style={{ margin: '0 auto 20px', maxWidth: '34rem', color: 'var(--muted)' }}>
                {savedParam
                  ? 'Tap the heart button on any holiday card to build a shortlist you can send straight to Sarfaraj.'
                  : 'Try clearing a filter or ask Sarfaraj directly—we build custom routes for destinations beyond this list too.'}
              </p>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-primary" onClick={clearAllFilters}>
                  Browse all destinations
                </button>
                <Link to="/contact" className="btn btn-outline">
                  Request a custom itinerary
                </Link>
              </div>
            </div>
          ) : (
            <div className="catalogue-grid">
              {filtered.map((pkg) => (
                <PackageCard
                  key={pkg.id}
                  pkg={pkg}
                  saved={isSaved(pkg.id)}
                  onToggleSave={toggleSaved}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <ContactBanner settings={settings} />
    </>
  );
}

export function PackageDetailPage({
  data,
  isSaved,
  toggleSaved,
}: {
  data: BootstrapPayload;
  isSaved: (id: string) => boolean;
  toggleSaved: (id: string) => void;
}) {
  const { id } = useParams();
  const { packages, settings } = data;
  const pkg = packages.find((p) => p.id === id);

  const [openDays, setOpenDays] = useState<number[]>([1]);

  useEffect(() => {
    setOpenDays([1]);
    window.scrollTo(0, 0);
  }, [id]);

  if (!pkg) {
    return (
      <section className="section">
        <div className="container">
          <div className="empty-state">
            <p className="overline">Itinerary unavailable</p>
            <h1 className="editorial-title" style={{ marginBottom: 12 }}>
              This holiday is no longer listed.
            </h1>
            <p style={{ margin: '0 auto 24px', maxWidth: '36rem' }}>
              It may have been drafted or replaced by an updated route. Browse our published India
              and international holidays or contact {settings.ownerName} directly.
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/destinations" className="btn btn-primary">
                Browse destinations
              </Link>
              <Link to="/contact" className="btn btn-outline">
                Ask Sarfaraj
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const saved = isSaved(pkg.id);
  const toggleDay = (dayNum: number) => {
    setOpenDays((prev) =>
      prev.includes(dayNum) ? prev.filter((d) => d !== dayNum) : [...prev, dayNum],
    );
  };

  const related = packages
    .filter((p) => p.id !== pkg.id)
    .sort((a, b) => {
      const aScore = (a.category === pkg.category ? 2 : 0) + (a.style === pkg.style ? 1 : 0);
      const bScore = (b.category === pkg.category ? 2 : 0) + (b.style === pkg.style ? 1 : 0);
      return bScore - aScore;
    })
    .slice(0, 3);

  const waMessage = `Hello ${settings.ownerName}, I'd like a personal quote for ${pkg.destination} (${formatDuration(pkg.days, pkg.nights)} — ${pkg.route}).`;

  return (
    <>
      <section className="section-tight">
        <div className="container">
          <nav
            aria-label="Breadcrumb"
            style={{ marginBottom: 16, fontSize: '0.875rem', color: 'var(--muted)' }}
          >
            <Link to="/">Home</Link> /{' '}
            <Link to={`/destinations?category=${pkg.category}`}>
              {pkg.category === 'Domestic' ? 'India holidays' : 'International holidays'}
            </Link>{' '}
            / <span style={{ color: 'var(--ink)', fontWeight: 600 }}>{pkg.destination}</span>
          </nav>

          <div className="package-hero-wrap">
            <img src={pkg.image} alt={`${pkg.destination} — illustrative editorial landscape`} />
          </div>

          <div className="package-detail-layout">
            <div>
              <p className="overline">
                {pkg.category === 'Domestic' ? 'INDIA' : 'INTERNATIONAL'} · {pkg.style}
              </p>
              <h1 className="editorial-title" style={{ marginBottom: 12 }}>
                {pkg.destination}
              </h1>
              <p
                style={{
                  fontSize: '1.125rem',
                  margin: '0 0 10px',
                  color: 'var(--ink)',
                  fontWeight: 500,
                }}
              >
                {pkg.title}
              </p>
              <p className="lead-copy" style={{ fontSize: '1.0625rem' }}>
                {pkg.summary}
              </p>

              <div className="facts-strip">
                <div className="fact-cell">
                  <span>Duration</span>
                  <strong>{formatDuration(pkg.days, pkg.nights)}</strong>
                </div>
                <div className="fact-cell">
                  <span>Route</span>
                  <strong>{pkg.route}</strong>
                </div>
                <div className="fact-cell">
                  <span>Travel style</span>
                  <strong>{pkg.style}</strong>
                </div>
              </div>

              <div className="section-header-row" style={{ marginBottom: 16, marginTop: 32 }}>
                <div>
                  <h2 className="section-title" style={{ fontSize: '1.5rem' }}>
                    Day-by-day itinerary ({pkg.days} days)
                  </h2>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setOpenDays(pkg.itinerary.map((d) => d.day))}
                  >
                    Expand all
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setOpenDays([1])}
                  >
                    Reset
                  </button>
                </div>
              </div>

              <div className="day-accordion">
                {pkg.itinerary.map((item) => {
                  const isOpen = openDays.includes(item.day);
                  return (
                    <div key={item.day} className="day-item">
                      <button
                        type="button"
                        className="day-trigger"
                        aria-expanded={isOpen}
                        onClick={() => toggleDay(item.day)}
                      >
                        <span className="day-trigger-left">
                          <span className="day-badge">Day {item.day}</span>
                          <span className="day-title">{item.title}</span>
                        </span>
                        {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                      </button>
                      {isOpen && <div className="day-body">{item.description}</div>}
                    </div>
                  );
                })}
              </div>

              <div className="inclusions-grid">
                <div className="info-box">
                  <h3>Typical inclusions</h3>
                  <ul className="clean-list">
                    {pkg.inclusions.map((inc) => (
                      <li key={inc}>{inc}</li>
                    ))}
                  </ul>
                </div>

                <div className="info-box">
                  <h3>Not included unless requested</h3>
                  <ul className="clean-list">
                    {pkg.exclusions.map((exc) => (
                      <li key={exc}>{exc}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {pkg.notes && (
                <div className="info-box" style={{ marginTop: 20 }}>
                  <h3>Travel &amp; planning notes</h3>
                  <p style={{ margin: 0 }}>{pkg.notes}</p>
                </div>
              )}

              <div className="disclosure-note">
                <strong style={{ color: 'var(--ink)' }}>Illustrative photography:</strong>{' '}
                {settings.imageDisclosure}
              </div>
            </div>

            <aside className="quote-sidebar" aria-label="Request a quote for this itinerary">
              <p className="overline" style={{ marginBottom: 8 }}>
                Personal quotation
              </p>
              <h2 className="section-title" style={{ fontSize: '1.45rem', marginBottom: 8 }}>
                Plan {pkg.destination} with {settings.ownerName}
              </h2>
              <p style={{ marginTop: 0, fontSize: '0.9375rem', color: 'var(--muted)' }}>
                {pkg.route} · {formatDuration(pkg.days, pkg.nights)}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 18 }}>
                <Link
                  to={`/contact?interest=${encodeURIComponent(pkg.destination)}`}
                  className="btn btn-primary"
                >
                  Request a personal quote
                </Link>
                <a
                  href={buildWhatsAppUrl(settings.whatsappNumber, waMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-olive"
                >
                  <MessageCircle size={18} />
                  <span>WhatsApp {settings.ownerName}</span>
                </a>
                <button
                  type="button"
                  className="btn btn-outline"
                  aria-pressed={saved}
                  onClick={() => toggleSaved(pkg.id)}
                >
                  <Heart size={18} fill={saved ? 'currentColor' : 'none'} />
                  <span>{saved ? 'Saved in shortlist' : 'Save to shortlist'}</span>
                </button>
              </div>

              <hr className="divider" style={{ marginBlock: 20 }} />

              <div
                style={{
                  fontSize: '0.875rem',
                  color: 'var(--muted)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div>
                  <strong style={{ color: 'var(--ink)', display: 'block' }}>
                    {settings.ownerName} · {settings.ownerRole}
                  </strong>
                  <span>{settings.officeHours}</span>
                </div>
                <a href={`tel:${settings.phoneHref}`} className="utility-link">
                  <Phone size={15} />
                  <span>{settings.phoneDisplay}</span>
                </a>
                <a
                  href={buildMailtoUrl(
                    settings.email,
                    `Quote enquiry: ${pkg.destination}`,
                    waMessage,
                  )}
                  className="utility-link"
                >
                  <Mail size={15} />
                  <span>{settings.email}</span>
                </a>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section-tight section-warm">
          <div className="container">
            <div className="section-header-row">
              <div>
                <p className="overline">More ideas</p>
                <h2 className="section-title">Related holidays</h2>
              </div>
              <Link to="/destinations" className="btn btn-outline btn-sm">
                View all destinations
              </Link>
            </div>
            <div className="catalogue-grid">
              {related.map((item) => (
                <PackageCard
                  key={item.id}
                  pkg={item}
                  saved={isSaved(item.id)}
                  onToggleSave={toggleSaved}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

export function ServicesPage({ data }: { data: BootstrapPayload }) {
  const { services, settings } = data;
  return (
    <>
      <section className="page-header">
        <div className="container">
          <div className="page-header-row">
            <div>
              <h1 className="page-header-title">Travel services</h1>
              <p className="page-header-sub">
                Hotels, flights, rail/bus, cruises, passports, insurance, and visas handled by{' '}
                {settings.ownerName}.
              </p>
            </div>
            <Link to="/contact" className="btn btn-primary btn-sm">
              Request assistance
            </Link>
          </div>
        </div>
      </section>

      <section className="page-body">
        <div className="container">
          <div className="services-visual-grid">
            {services.map((svc) => (
              <article key={svc.id} className="service-visual-card">
                <Link to={`/service/${svc.id}`} className="service-visual-photo">
                  <img
                    src={svc.image}
                    alt={`${svc.name} — illustrative travel image`}
                    loading="lazy"
                  />
                  <span className="service-visual-badge" aria-hidden="true">
                    <ServiceIcon name={svc.icon} size={20} />
                  </span>
                </Link>

                <div className="service-visual-body">
                  <h2 className="service-visual-title">
                    <Link to={`/service/${svc.id}`}>{svc.name}</Link>
                  </h2>
                  <p className="service-visual-sub">{svc.subtitle}</p>

                  <div className="service-visual-actions">
                    <Link to={`/service/${svc.id}`} className="btn btn-outline btn-sm">
                      Details
                    </Link>
                    <Link
                      to={`/contact?interest=${encodeURIComponent(svc.name)}`}
                      className="btn btn-primary btn-sm"
                    >
                      Enquire
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <ContactBanner settings={settings} />
    </>
  );
}

export function ServiceDetailPage({ data }: { data: BootstrapPayload }) {
  const { id } = useParams();
  const { services, settings } = data;
  const svc = services.find((s) => s.id === id);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  if (!svc) {
    return (
      <section className="section">
        <div className="container">
          <div className="empty-state">
            <p className="overline">Service unavailable</p>
            <h1 className="editorial-title" style={{ marginBottom: 12 }}>
              This service could not be found.
            </h1>
            <Link to="/services" className="btn btn-primary">
              View all travel services
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const others = services.filter((s) => s.id !== svc.id).slice(0, 4);

  return (
    <>
      <section className="section-tight">
        <div className="container">
          <nav
            aria-label="Breadcrumb"
            style={{ marginBottom: 16, fontSize: '0.875rem', color: 'var(--muted)' }}
          >
            <Link to="/">Home</Link> / <Link to="/services">Travel services</Link> /{' '}
            <span style={{ color: 'var(--ink)', fontWeight: 600 }}>{svc.name}</span>
          </nav>

          <div className="package-detail-layout">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
                <div className="service-icon-box" style={{ width: 52, height: 52 }}>
                  <ServiceIcon name={svc.icon} size={26} />
                </div>
                <div>
                  <p className="overline" style={{ marginBottom: 4 }}>
                    ABSM Travel Desk
                  </p>
                  <h1 className="editorial-title">{svc.name}</h1>
                </div>
              </div>

              <p
                style={{
                  fontSize: '1.125rem',
                  fontWeight: 600,
                  color: 'var(--accent)',
                  margin: '0 0 14px',
                }}
              >
                {svc.subtitle}
              </p>
              <p className="lead-copy" style={{ fontSize: '1.0625rem', marginBottom: 24 }}>
                {svc.description}
              </p>

              {svc.image && (
                <div className="package-hero-wrap" style={{ marginBottom: 24 }}>
                  <img
                    src={svc.image}
                    alt={`${svc.name} — illustrative travel image`}
                    style={{ maxHeight: 340 }}
                  />
                </div>
              )}

              <div className="info-box">
                <h3>What assistance is included</h3>
                <ul className="clean-list" style={{ listStyle: 'none', paddingLeft: 0 }}>
                  {svc.assistance.map((item) => (
                    <li key={item} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                      <Check
                        size={18}
                        style={{ color: 'var(--accent)', flexShrink: 0, marginTop: 3 }}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <aside className="quote-sidebar">
              <p className="overline" style={{ marginBottom: 8 }}>
                Ask {settings.ownerName}
              </p>
              <h2 className="section-title" style={{ fontSize: '1.4rem', marginBottom: 10 }}>
                Need {svc.name.toLowerCase()}?
              </h2>
              <p style={{ marginTop: 0, fontSize: '0.9375rem', color: 'var(--muted)' }}>
                Share your dates or destination requirements and {settings.ownerName} will send
                exact documentation or booking options directly.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 18 }}>
                <Link
                  to={`/contact?interest=${encodeURIComponent(svc.name)}`}
                  className="btn btn-primary"
                >
                  Request assistance
                </Link>
                <a
                  href={buildWhatsAppUrl(
                    settings.whatsappNumber,
                    `Hello ${settings.ownerName}, I'd like help with ${svc.name} at ABSM Holidays.`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-olive"
                >
                  <MessageCircle size={18} />
                  <span>WhatsApp {settings.ownerName}</span>
                </a>
                <a href={`tel:${settings.phoneHref}`} className="btn btn-outline">
                  <Phone size={18} />
                  <span>{settings.phoneDisplay}</span>
                </a>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="section-tight section-warm">
        <div className="container">
          <div className="section-header-row">
            <h2 className="section-title">Other travel services</h2>
            <Link to="/services" className="btn btn-outline btn-sm">
              All {services.length} services
            </Link>
          </div>
          <div className="service-rows-grid">
            {others.map((item) => (
              <Link key={item.id} to={`/service/${item.id}`} className="service-row-card">
                <div className="service-icon-box">
                  <ServiceIcon name={item.icon} />
                </div>
                <div className="service-row-content">
                  <h3>{item.name}</h3>
                  <p className="service-row-subtitle">{item.subtitle}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function AboutPage({ data }: { data: BootstrapPayload }) {
  const { settings } = data;
  const steps = [
    {
      step: '01',
      title: 'Tell us where and when you want to travel',
      text: 'Pick an itinerary from the catalogue or message Sarfaraj with your preferred month, group size and departure city.',
    },
    {
      step: '02',
      title: 'Review a clear, tailor-made plan',
      text: 'Receive a suggested route with verified hotels, transfer timings, honest inclusions and upfront exclusions.',
    },
    {
      step: '03',
      title: 'Refine flights, rail, visas and rooms',
      text: 'Adjust hotel tiers, vegetarian/Jain dining notes, senior-friendly pacing or visa & insurance support in one conversation.',
    },
    {
      step: '04',
      title: 'Travel with direct owner support',
      text: 'Confirm directly offline once happy, and carry Sarfaraj’s direct phone and WhatsApp contact throughout your holiday.',
    },
  ];

  return (
    <>
      <section className="page-header">
        <div className="container">
          <h1 className="page-header-title">About ABSM Holidays</h1>
          <p className="page-header-sub">
            {settings.tagline} · Planned personally with {settings.ownerName}.
          </p>
        </div>
      </section>

      <section className="page-body">
        <div className="container">
          <div className="owner-intro-grid">
            <div>
              <h2 className="section-title" style={{ marginBottom: 14 }}>
                Who plans your trip
              </h2>
              <p>{settings.ownerStory}</p>
              <p>
                Whether you are coordinating a family Char Dham yatra, a honeymoon in Bali or the
                Maldives, or a multi-city Silk Road trip through Uzbekistan, you speak directly with{' '}
                <strong>{settings.ownerName}</strong> ({settings.ownerRole}).
              </p>

              <div className="info-box" style={{ marginTop: 22 }}>
                <h3>Direct contact details</h3>
                <ul className="clean-list" style={{ listStyle: 'none', paddingLeft: 0 }}>
                  <li>
                    <strong>Owner:</strong> {settings.ownerName}
                  </li>
                  <li>
                    <strong>Phone &amp; WhatsApp:</strong>{' '}
                    <a
                      href={`tel:${settings.phoneHref}`}
                      style={{ color: 'var(--accent)', fontWeight: 600 }}
                    >
                      {settings.phoneDisplay}
                    </a>
                  </li>
                  <li>
                    <strong>Email:</strong>{' '}
                    <a
                      href={buildMailtoUrl(settings.email, 'Enquiry — ABSM Holidays')}
                      style={{ color: 'var(--accent)', fontWeight: 600 }}
                    >
                      {settings.email}
                    </a>
                  </li>
                  <li>
                    <strong>Hours:</strong> {settings.officeHours}
                  </li>
                </ul>
              </div>
            </div>

            <div className="owner-photo-frame">
              <img
                src="/images/about-planning.webp"
                alt="Travel maps and notebooks — illustrative editorial photo"
              />
            </div>
          </div>

          <div style={{ marginTop: 56 }}>
            <p className="overline">How an inquiry progresses</p>
            <h2 className="section-title" style={{ marginBottom: 24 }}>
              Four calm steps, no automated checkout.
            </h2>

            <div
              className="benefits-grid"
              style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))' }}
            >
              {steps.map((s) => (
                <div key={s.step} className="benefit-card">
                  <span
                    style={{
                      display: 'inline-block',
                      fontWeight: 600,
                      fontSize: '0.875rem',
                      color: 'var(--accent)',
                      marginBottom: 8,
                    }}
                  >
                    Step {s.step}
                  </span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <ContactBanner settings={settings} />
    </>
  );
}

export function ContactPage({ data }: { data: BootstrapPayload }) {
  const { settings, packages, services } = data;
  const [searchParams] = useSearchParams();
  const initialInterest = searchParams.get('interest') || '';

  return (
    <>
      <section className="page-header">
        <div className="container">
          <h1 className="page-header-title">Ask {settings.ownerName} for a personal quote</h1>
          <p className="page-header-sub">
            Share your dates and group size. No instant payments or card details are collected
            online.
          </p>
        </div>
      </section>

      <section className="page-body">
        <div className="container">
          <div className="contact-layout">
            <QuoteForm
              settings={settings}
              packages={packages}
              services={services}
              initialInterest={initialInterest}
            />

            <aside style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div className="info-box">
                <p className="overline" style={{ marginBottom: 6 }}>
                  Talk directly
                </p>
                <h2 className="section-title" style={{ fontSize: '1.35rem', marginBottom: 10 }}>
                  {settings.ownerName}
                </h2>
                <p style={{ marginTop: 0, color: 'var(--muted)' }}>
                  {settings.ownerRole} · {settings.businessName}
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <a href={`tel:${settings.phoneHref}`} className="btn btn-olive">
                    <Phone size={17} />
                    <span>Call {settings.phoneDisplay}</span>
                  </a>
                  <a
                    href={buildWhatsAppUrl(
                      settings.whatsappNumber,
                      `Hello ${settings.ownerName}, I'd like to enquire about ${initialInterest || 'a holiday package'}.`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline"
                  >
                    <MessageCircle size={17} />
                    <span>Chat on WhatsApp</span>
                  </a>
                  <a
                    href={buildMailtoUrl(
                      settings.email,
                      `Travel enquiry${initialInterest ? `: ${initialInterest}` : ''}`,
                    )}
                    className="btn btn-outline"
                  >
                    <Mail size={17} />
                    <span>{settings.email}</span>
                  </a>
                </div>
              </div>

              <div className="info-box">
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <Sparkles
                    size={18}
                    style={{ color: 'var(--accent)', flexShrink: 0, marginTop: 3 }}
                  />
                  <div>
                    <h3 style={{ marginBottom: 6 }}>What happens after you submit?</h3>
                    <p style={{ margin: 0, fontSize: '0.9375rem', color: 'var(--muted)' }}>
                      {settings.responsePromise}
                    </p>
                  </div>
                </div>
              </div>

              <div className="info-box">
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <MapPin
                    size={18}
                    style={{ color: 'var(--olive)', flexShrink: 0, marginTop: 3 }}
                  />
                  <div>
                    <h3 style={{ marginBottom: 6 }}>Service coverage</h3>
                    <p style={{ margin: 0, fontSize: '0.9375rem', color: 'var(--muted)' }}>
                      {settings.location}
                      <br />
                      {settings.officeHours}
                    </p>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}

export function PrivacyPage({ data }: { data: BootstrapPayload }) {
  const { settings } = data;
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: '820px' }}>
        <p className="overline">Legal &amp; data care</p>
        <h1 className="editorial-title" style={{ marginBottom: 24 }}>
          Privacy policy
        </h1>

        <div className="info-box" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div>
            <h3>1. Inquiry information we collect</h3>
            <p style={{ margin: 0 }}>
              When you submit a trip or service enquiry on {settings.businessName}, we store your
              name, phone/WhatsApp number, optional email address, destination/service interest,
              optional travel date, traveller count and notes privately in our owner workspace so{' '}
              {settings.ownerName} can prepare and follow up on your quote.
            </p>
          </div>

          <div>
            <h3>2. How your inquiry data is used</h3>
            <p style={{ margin: 0 }}>
              Details submitted through this website are used solely to respond to your travel
              enquiry, check availability with hotels or transport partners and coordinate your
              trip. We do not sell, rent or distribute visitor contact lists, and this site sends no
              automated promotional mailshots or SMS blasts.
            </p>
          </div>

          <div>
            <h3>3. Browser-stored saved trips</h3>
            <p style={{ margin: 0 }}>
              When you click the heart icon to save trips into a shortlist, your browser stores
              those selected package identifiers locally inside <code>localStorage</code> under{' '}
              <code>absm-saved-trips</code>. That list remains on your own device and is not linked
              to any customer account.
            </p>
          </div>

          <div>
            <h3>4. Contact &amp; deletion requests</h3>
            <p style={{ margin: 0 }}>
              To update or delete an enquiry you submitted, call{' '}
              <a
                href={`tel:${settings.phoneHref}`}
                style={{ color: 'var(--accent)', fontWeight: 600 }}
              >
                {settings.phoneDisplay}
              </a>{' '}
              or email{' '}
              <a
                href={buildMailtoUrl(settings.email, 'Privacy enquiry — ABSM Holidays')}
                style={{ color: 'var(--accent)', fontWeight: 600 }}
              >
                {settings.email}
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function TermsPage({ data }: { data: BootstrapPayload }) {
  const { settings } = data;
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: '820px' }}>
        <p className="overline">Terms &amp; disclosures</p>
        <h1 className="editorial-title" style={{ marginBottom: 24 }}>
          Terms of enquiry &amp; illustrative imagery
        </h1>

        <div className="info-box" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div>
            <h3>1. Personal quotations instead of online checkout</h3>
            <p style={{ margin: 0 }}>
              This website showcases sample holiday routes, durations, day-by-day plans and travel
              assistance services offered by {settings.businessName}. No binding bookings, prices,
              payments or instant reservations are executed online. Final quotes, inclusions,
              cancellation policies and hotel confirmations are issued personally by{' '}
              {settings.ownerName} prior to booking.
            </p>
          </div>

          <div>
            <h3>2. Availability, permits &amp; visas</h3>
            <p style={{ margin: 0 }}>
              Suggested itineraries remain subject to seasonal road access, airline schedules, hotel
              room availability and official visa or permit approvals (such as Leh Ladakh,
              Lakshadweep, Char Dham registration and international tourist visas).
            </p>
          </div>

          <div>
            <h3>3. Illustrative destination photography</h3>
            <p style={{ margin: 0 }}>
              <Info size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              {settings.imageDisclosure}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
