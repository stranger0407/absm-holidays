import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ArrowUpRight,
  BookOpenCheck,
  Building2,
  Compass,
  Globe2,
  Heart,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Plane,
  ShieldCheck,
  Ship,
  TrainFront,
  X,
} from 'lucide-react';
import {
  buildMailtoUrl,
  buildWhatsAppUrl,
  formatDuration,
  type HolidayPackage,
  type SiteSettings,
} from './lib.ts';

export function ServiceIcon({ name, size = 22 }: { name: string; size?: number }) {
  const props = { size, strokeWidth: 1.75, 'aria-hidden': true as const };
  switch (name) {
    case 'Compass':
      return <Compass {...props} />;
    case 'Building2':
      return <Building2 {...props} />;
    case 'Plane':
      return <Plane {...props} />;
    case 'TrainFront':
      return <TrainFront {...props} />;
    case 'Ship':
      return <Ship {...props} />;
    case 'BookOpenCheck':
      return <BookOpenCheck {...props} />;
    case 'ShieldCheck':
      return <ShieldCheck {...props} />;
    case 'Globe2':
      return <Globe2 {...props} />;
    default:
      return <Compass {...props} />;
  }
}

export function PackageCard({
  pkg,
  saved,
  onToggleSave,
}: {
  pkg: HolidayPackage;
  saved: boolean;
  onToggleSave: (id: string) => void;
}) {
  return (
    <article className="package-card">
      <div className="package-photo-wrap">
        <Link to={`/package/${pkg.id}`} aria-label={`View ${pkg.destination} itinerary`}>
          <img
            src={pkg.image}
            alt={`${pkg.destination} — illustrative destination landscape`}
            loading="lazy"
          />
        </Link>
        <button
          type="button"
          className="heart-btn"
          aria-pressed={saved}
          aria-label={
            saved
              ? `Remove ${pkg.destination} from saved trips`
              : `Save ${pkg.destination} to saved trips`
          }
          onClick={() => onToggleSave(pkg.id)}
        >
          <Heart size={18} strokeWidth={1.9} fill={saved ? 'currentColor' : 'none'} />
        </button>
        <span className="style-badge">{pkg.style}</span>
      </div>

      <div className="package-card-body">
        <div className="package-meta-row">
          <span>{pkg.category === 'Domestic' ? 'INDIA' : 'INTERNATIONAL'}</span>
          <span>{formatDuration(pkg.days, pkg.nights)}</span>
        </div>

        <h3 className="package-card-title">
          <Link to={`/package/${pkg.id}`}>{pkg.destination}</Link>
        </h3>

        <div className="package-route-line">
          <MapPin size={15} strokeWidth={1.85} aria-hidden="true" />
          <span>{pkg.route}</span>
        </div>

        <div className="package-card-actions">
          <Link to={`/package/${pkg.id}`} className="btn btn-outline btn-sm">
            View itinerary
          </Link>
          <Link
            to={`/contact?interest=${encodeURIComponent(pkg.destination)}`}
            className="btn btn-primary btn-sm"
          >
            Enquire
          </Link>
        </div>
      </div>
    </article>
  );
}

export function SiteHeader({
  settings,
  savedCount,
}: {
  settings: SiteSettings;
  savedCount: number;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const search = new URLSearchParams(location.search);
  const isIndiaActive =
    location.pathname === '/destinations' &&
    search.get('category') === 'Domestic' &&
    !search.get('saved');
  const isIntlActive =
    location.pathname === '/destinations' &&
    search.get('category') === 'International' &&
    !search.get('saved');
  const isSavedActive = location.pathname === '/destinations' && search.get('saved') === '1';

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <div className="utility-strip">
        <div className="container utility-strip-inner">
          <span className="utility-strip-desc">
            Personalised domestic &amp; international travel planning · Direct with{' '}
            {settings.ownerName}
          </span>
          <div className="utility-contacts">
            <a href={`tel:${settings.phoneHref}`} className="utility-link">
              <Phone size={13} strokeWidth={2} aria-hidden="true" />
              <span>{settings.phoneDisplay}</span>
            </a>
            <a
              href={buildMailtoUrl(settings.email, 'Holiday enquiry — ABSM Holidays')}
              className="utility-link"
            >
              <Mail size={13} strokeWidth={2} aria-hidden="true" />
              <span>{settings.email}</span>
            </a>
          </div>
        </div>
      </div>

      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand-link" onClick={closeMenu} aria-label="ABSM Holidays home">
            <span className="brand-logo-box">
              <img
                src="/images/logo.webp"
                alt="ABSM Holidays — Travel Beyond Expectations"
                width={166}
                height={68}
              />
            </span>
          </Link>

          <nav className="desktop-nav" aria-label="Primary navigation">
            <Link
              to="/destinations?category=Domestic"
              className={`nav-link${isIndiaActive ? ' active' : ''}`}
            >
              India holidays
            </Link>
            <Link
              to="/destinations?category=International"
              className={`nav-link${isIntlActive ? ' active' : ''}`}
            >
              International holidays
            </Link>
            <NavLink
              to="/services"
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              Travel services
            </NavLink>
            <NavLink
              to="/about"
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              About us
            </NavLink>
            <Link
              to="/destinations?saved=1"
              className={`nav-link${isSavedActive ? ' active' : ''}`}
            >
              <span>Saved</span>
              {savedCount > 0 && (
                <span className="saved-count-pill" aria-label={`${savedCount} saved trips`}>
                  {savedCount}
                </span>
              )}
            </Link>
          </nav>

          <div className="header-actions">
            <Link
              to="/destinations?saved=1"
              className="btn btn-outline btn-sm mobile-saved-shortcut"
              aria-label={`Saved trips (${savedCount})`}
              onClick={closeMenu}
            >
              <Heart size={16} strokeWidth={1.9} fill={savedCount > 0 ? 'currentColor' : 'none'} />
              <span>{savedCount}</span>
            </Link>

            <Link to="/contact" className="btn btn-primary btn-header desktop-only-cta">
              Plan a trip
            </Link>

            <button
              type="button"
              className="mobile-menu-btn"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      <div id="mobile-nav" className={`mobile-drawer${menuOpen ? ' open' : ''}`}>
        <div className="mobile-drawer-links">
          <Link
            to="/destinations?category=Domestic"
            className={isIndiaActive ? 'active' : ''}
            onClick={closeMenu}
          >
            <span>India holidays</span>
          </Link>
          <Link
            to="/destinations?category=International"
            className={isIntlActive ? 'active' : ''}
            onClick={closeMenu}
          >
            <span>International holidays</span>
          </Link>
          <Link
            to="/services"
            className={location.pathname.startsWith('/service') ? 'active' : ''}
            onClick={closeMenu}
          >
            <span>Travel services</span>
          </Link>
          <Link
            to="/about"
            className={location.pathname === '/about' ? 'active' : ''}
            onClick={closeMenu}
          >
            <span>About us</span>
          </Link>
          <Link
            to="/destinations?saved=1"
            className={isSavedActive ? 'active' : ''}
            onClick={closeMenu}
          >
            <span>Saved trips</span>
            {savedCount > 0 && <span className="saved-count-pill">{savedCount}</span>}
          </Link>
        </div>

        <div className="mobile-drawer-cta">
          <Link to="/contact" className="btn btn-primary" onClick={closeMenu}>
            Plan a trip
          </Link>
          <a href={`tel:${settings.phoneHref}`} className="btn btn-outline">
            <Phone size={16} />
            <span>
              Talk to {settings.ownerName} · {settings.phoneDisplay}
            </span>
          </a>
        </div>
      </div>
    </>
  );
}

export function ContactBanner({ settings }: { settings: SiteSettings }) {
  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.ownerName}, I'd like help choosing a holiday package with ABSM Holidays.`,
  );
  return (
    <section className="section-tight">
      <div className="container">
        <div className="contact-banner">
          <div style={{ maxWidth: '38rem' }}>
            <p className="overline">Personal consultation</p>
            <h2 className="section-title" style={{ marginBottom: 10 }}>
              Need help choosing a holiday?
            </h2>
            <p style={{ margin: 0, color: 'var(--body)' }}>
              Tell {settings.ownerName} your month of travel, group size and pace. You will receive
              a clear, tailored route and honest inclusions without automated sales funnels.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/contact" className="btn btn-primary">
              Plan a trip
            </Link>
            <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn btn-olive">
              <MessageCircle size={17} />
              <span>WhatsApp</span>
            </a>
            <a href={`tel:${settings.phoneHref}`} className="btn btn-outline">
              <Phone size={17} />
              <span>{settings.phoneDisplay}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.ownerName}, I'd like to discuss a holiday enquiry.`,
  );

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div
              style={{
                display: 'inline-block',
                background: '#fdfcf9',
                padding: '8px 14px',
                borderRadius: '8px',
                marginBottom: 16,
              }}
            >
              <img
                src="/images/logo.webp"
                alt={settings.businessName}
                width={146}
                height={60}
                style={{ width: 146, height: 60, objectFit: 'contain' }}
              />
            </div>
            <p style={{ margin: '0 0 8px', color: '#ffffff', fontWeight: 600 }}>
              {settings.tagline}
            </p>
            <p style={{ margin: 0, maxWidth: '24rem', fontSize: '0.9375rem' }}>
              Tailor-made domestic and international holidays, hotel reservations, air/rail
              ticketing, cruises, passport help, travel insurance and visa &amp; forex assistance,
              personally overseen by {settings.ownerName}.
            </p>
          </div>

          <div>
            <h3 className="footer-heading">Holidays</h3>
            <ul className="footer-links">
              <li>
                <Link to="/destinations?category=Domestic">India holidays</Link>
              </li>
              <li>
                <Link to="/destinations?category=International">International holidays</Link>
              </li>
              <li>
                <Link to="/destinations?mood=water">By the water</Link>
              </li>
              <li>
                <Link to="/destinations?mood=mountains">Up in the mountains</Link>
              </li>
              <li>
                <Link to="/destinations?mood=stories">Somewhere full of stories</Link>
              </li>
              <li>
                <Link to="/destinations?saved=1">Saved shortlist</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Services &amp; Company</h3>
            <ul className="footer-links">
              <li>
                <Link to="/services">All travel services</Link>
              </li>
              <li>
                <Link to="/about">About {settings.ownerName}</Link>
              </li>
              <li>
                <Link to="/contact">Request a personal quote</Link>
              </li>
              <li>
                <Link to="/privacy">Privacy policy</Link>
              </li>
              <li>
                <Link to="/terms">Terms &amp; disclosures</Link>
              </li>
              <li>
                <Link to="/admin">Owner workspace</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Direct Contact</h3>
            <ul className="footer-links">
              <li>
                {settings.ownerName} · {settings.ownerRole}
              </li>
              <li>
                <a href={`tel:${settings.phoneHref}`}>{settings.phoneDisplay}</a>
              </li>
              <li>
                <a href={waUrl} target="_blank" rel="noopener noreferrer">
                  WhatsApp Chat
                </a>
              </li>
              <li>
                <a href={buildMailtoUrl(settings.email, 'Enquiry — ABSM Holidays')}>
                  {settings.email}
                </a>
              </li>
              <li style={{ color: 'rgba(255,255,255,0.68)', fontSize: '0.875rem' }}>
                {settings.officeHours}
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            &copy; {new Date().getFullYear()} {settings.businessName}. Owner: {settings.ownerName}.
          </span>
          <span>
            Inquiry-led bespoke planning · No hidden automated checkout · Illustrative photography
          </span>
        </div>
      </div>
    </footer>
  );
}

export function WhatsAppWidget({ settings }: { settings: SiteSettings }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('Hi Sarfaraj, could you help me plan an upcoming holiday?');

  const waHref = buildWhatsAppUrl(settings.whatsappNumber, draft);

  return (
    <div className="whatsapp-dock">
      {open && (
        <div className="whatsapp-panel" role="dialog" aria-label="WhatsApp consultation">
          <div className="whatsapp-panel-header">
            <div>
              <strong style={{ display: 'block', color: 'var(--ink)' }}>
                {settings.ownerName}
              </strong>
              <span style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>
                {settings.ownerRole} · {settings.businessName}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close WhatsApp panel"
              style={{
                border: 0,
                background: 'transparent',
                cursor: 'pointer',
                padding: 4,
                color: 'var(--muted)',
              }}
            >
              <X size={18} />
            </button>
          </div>

          <label
            htmlFor="wa-draft"
            className="field-label"
            style={{ display: 'block', marginBottom: 6 }}
          >
            Your message
          </label>
          <textarea
            id="wa-draft"
            rows={3}
            className="field-control"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            style={{ marginBottom: 12, resize: 'vertical' }}
          />

          <div style={{ display: 'flex', gap: 8 }}>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-olive btn-sm"
              style={{ flex: 1 }}
            >
              <span>Send via WhatsApp</span>
              <ArrowUpRight size={16} />
            </a>
          </div>
          <p style={{ margin: '10px 0 0', fontSize: '0.75rem', color: 'var(--muted)' }}>
            Opens WhatsApp directly to {settings.phoneDisplay}.
          </p>
        </div>
      )}

      <button
        type="button"
        className="whatsapp-launcher"
        aria-expanded={open}
        aria-label={`Chat with ${settings.ownerName} on WhatsApp`}
        onClick={() => setOpen((v) => !v)}
      >
        <MessageCircle size={20} strokeWidth={2} />
        <span className="whatsapp-launcher-label">WhatsApp {settings.ownerName.split(' ')[0]}</span>
      </button>
    </div>
  );
}
