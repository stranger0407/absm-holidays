import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Briefcase,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  Map as MapIcon,
  MessageCircle,
  Phone,
  Plus,
  Settings as SettingsIcon,
  Trash2,
  Upload,
} from 'lucide-react';
import { ServiceIcon } from './components.tsx';
import {
  apiRequest,
  buildMailtoUrl,
  buildWhatsAppUrl,
  formatDateShort,
  formatDuration,
  type HolidayPackage,
  type InquiryRecord,
  type ItineraryDay,
  type SiteSettings,
  type TravelService,
} from './lib.ts';

interface DashboardData {
  user: { username: string; role: string };
  csrf: string;
  settings: SiteSettings;
  packages: HolidayPackage[];
  services: TravelService[];
  inquiries: InquiryRecord[];
  stats: {
    totalPackages: number;
    publishedPackages: number;
    totalServices: number;
    publishedServices: number;
    totalInquiries: number;
    newInquiries: number;
  };
}

type AdminTab = 'overview' | 'packages' | 'services' | 'inquiries' | 'settings';

const PACKAGE_CATEGORIES = ['Domestic', 'International'] as const;
const PACKAGE_STYLES = [
  'Mountain escape',
  'Nature & slow living',
  'Adventure',
  'Beach days',
  'Culture & heritage',
  'Island retreat',
  'Spiritual journeys',
  'City & discovery',
  'Family holidays',
];
const SERVICE_ICONS = [
  'Compass',
  'Building2',
  'Plane',
  'TrainFront',
  'Ship',
  'BookOpenCheck',
  'ShieldCheck',
  'Globe2',
];
const INQUIRY_STATUSES: Array<InquiryRecord['status']> = ['New', 'Contacted', 'Planning', 'Closed'];

function emptyPackage(): HolidayPackage {
  return {
    id: '',
    category: 'Domestic',
    destination: '',
    title: '',
    days: 5,
    nights: 4,
    route: '',
    style: 'Mountain escape',
    summary: '',
    image: '/images/kashmir.webp',
    featured: false,
    published: true,
    sortOrder: 100,
    itinerary: [
      {
        day: 1,
        title: 'Arrival & Local Transfer',
        description: 'Meet upon arrival and settle into your accommodation.',
      },
    ],
    inclusions: ['Accommodation with daily breakfast', 'Private transfers as per itinerary'],
    exclusions: ['Airfare or rail tickets unless added on request', 'Personal expenses'],
    notes: '',
  };
}

function emptyService(): TravelService {
  return {
    id: '',
    name: '',
    subtitle: '',
    description: '',
    icon: 'Compass',
    assistance: ['Personal consultation and document verification'],
    image: '/images/about-planning.webp',
    published: true,
    sortOrder: 10,
  };
}

export function AdminPage({ onPublicRefresh }: { onPublicRefresh: () => Promise<void> }) {
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [tab, setTab] = useState<AdminTab>('overview');
  const [toast, setToast] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  // Login state
  const [username, setUsername] = useState('sarfaraj');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Editors
  const [editingPkg, setEditingPkg] = useState<HolidayPackage | null>(null);
  const [editingSvc, setEditingSvc] = useState<TravelService | null>(null);
  const [settingsForm, setSettingsForm] = useState<SiteSettings | null>(null);
  const [inquiryFilter, setInquiryFilter] = useState<string>('All');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Password form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const session = await apiRequest<{ authenticated: boolean }>('/api/admin/session');
      if (!session.authenticated) {
        setDashboard(null);
        return;
      }
      const data = await apiRequest<DashboardData>('/api/admin/dashboard');
      setDashboard(data);
      setSettingsForm(data.settings);
    } catch {
      setDashboard(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const notify = (kind: 'success' | 'error', text: string) => {
    setToast({ kind, text });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      await apiRequest('/api/admin/login', {
        method: 'POST',
        body: { username: username.trim(), password },
      });
      setPassword('');
      await loadDashboard();
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    if (!dashboard) return;
    try {
      await apiRequest('/api/admin/logout', { method: 'POST', csrf: dashboard.csrf });
    } finally {
      setDashboard(null);
      setEditingPkg(null);
      setEditingSvc(null);
    }
  };

  const uploadImageFile = async (file: File, onDone: (url: string) => void) => {
    if (!dashboard) return;
    setUploading(true);
    setToast(null);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await fetch('/api/admin/uploads', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'x-csrf-token': dashboard.csrf,
        },
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Image upload failed.');
      }
      onDone(data.url);
      notify('success', `Uploaded ${data.url}`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSavePackage = async (e: FormEvent) => {
    e.preventDefault();
    if (!dashboard || !editingPkg) return;
    setSaving(true);
    setToast(null);
    try {
      const payload = {
        ...editingPkg,
        id: editingPkg.id || undefined,
        days: Number(editingPkg.days),
        nights: Math.max(0, Number(editingPkg.days) - 1),
        inclusions: editingPkg.inclusions.map((s) => s.trim()).filter(Boolean),
        exclusions: editingPkg.exclusions.map((s) => s.trim()).filter(Boolean),
        itinerary: editingPkg.itinerary.map((item, idx) => ({
          day: Number(item.day) || idx + 1,
          title: item.title.trim(),
          description: item.description.trim(),
        })),
      };

      if (editingPkg.id) {
        await apiRequest(`/api/admin/packages/${editingPkg.id}`, {
          method: 'PUT',
          csrf: dashboard.csrf,
          body: payload,
        });
        notify('success', `Updated package "${editingPkg.destination}".`);
      } else {
        await apiRequest('/api/admin/packages', {
          method: 'POST',
          csrf: dashboard.csrf,
          body: payload,
        });
        notify('success', `Created package "${editingPkg.destination}".`);
      }
      setEditingPkg(null);
      await loadDashboard();
      await onPublicRefresh();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save package.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickTogglePackage = async (pkg: HolidayPackage) => {
    if (!dashboard) return;
    try {
      await apiRequest(`/api/admin/packages/${pkg.id}`, {
        method: 'PUT',
        csrf: dashboard.csrf,
        body: { ...pkg, published: !pkg.published },
      });
      await loadDashboard();
      await onPublicRefresh();
      notify('success', `${pkg.destination} is now ${pkg.published ? 'a draft' : 'published'}.`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not update package status.');
    }
  };

  const handleDeletePackage = async (pkg: HolidayPackage) => {
    if (!dashboard) return;
    if (!window.confirm(`Delete "${pkg.destination}" permanently?`)) return;
    try {
      await apiRequest(`/api/admin/packages/${pkg.id}`, {
        method: 'DELETE',
        csrf: dashboard.csrf,
      });
      await loadDashboard();
      await onPublicRefresh();
      notify('success', `Deleted "${pkg.destination}".`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to delete package.');
    }
  };

  const handleSaveService = async (e: FormEvent) => {
    e.preventDefault();
    if (!dashboard || !editingSvc) return;
    setSaving(true);
    setToast(null);
    try {
      const payload = {
        ...editingSvc,
        id: editingSvc.id || undefined,
        assistance: editingSvc.assistance.map((s) => s.trim()).filter(Boolean),
      };
      if (editingSvc.id) {
        await apiRequest(`/api/admin/services/${editingSvc.id}`, {
          method: 'PUT',
          csrf: dashboard.csrf,
          body: payload,
        });
        notify('success', `Updated service "${editingSvc.name}".`);
      } else {
        await apiRequest('/api/admin/services', {
          method: 'POST',
          csrf: dashboard.csrf,
          body: payload,
        });
        notify('success', `Created service "${editingSvc.name}".`);
      }
      setEditingSvc(null);
      await loadDashboard();
      await onPublicRefresh();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save service.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteService = async (svc: TravelService) => {
    if (!dashboard) return;
    if (!window.confirm(`Delete service "${svc.name}" permanently?`)) return;
    try {
      await apiRequest(`/api/admin/services/${svc.id}`, {
        method: 'DELETE',
        csrf: dashboard.csrf,
      });
      await loadDashboard();
      await onPublicRefresh();
      notify('success', `Deleted service "${svc.name}".`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to delete service.');
    }
  };

  const handleInquiryStatus = async (id: string, status: InquiryRecord['status']) => {
    if (!dashboard) return;
    try {
      await apiRequest(`/api/admin/inquiries/${id}`, {
        method: 'PATCH',
        csrf: dashboard.csrf,
        body: { status },
      });
      await loadDashboard();
      notify('success', `Inquiry status updated to ${status}.`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to update inquiry status.');
    }
  };

  const handleDeleteInquiry = async (inq: InquiryRecord) => {
    if (!dashboard) return;
    if (!window.confirm(`Delete inquiry ${inq.reference} from ${inq.name}?`)) return;
    try {
      await apiRequest(`/api/admin/inquiries/${inq.id}`, {
        method: 'DELETE',
        csrf: dashboard.csrf,
      });
      await loadDashboard();
      notify('success', `Deleted inquiry ${inq.reference}.`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to delete inquiry.');
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!dashboard || !settingsForm) return;
    setSaving(true);
    setToast(null);
    try {
      await apiRequest('/api/admin/settings', {
        method: 'PUT',
        csrf: dashboard.csrf,
        body: settingsForm,
      });
      await loadDashboard();
      await onPublicRefresh();
      notify('success', 'Business settings updated.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!dashboard) return;
    if (newPassword !== confirmPassword) {
      notify('error', 'New password and confirmation do not match.');
      return;
    }
    setSaving(true);
    try {
      await apiRequest('/api/admin/password', {
        method: 'PUT',
        csrf: dashboard.csrf,
        body: { currentPassword, newPassword },
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      await loadDashboard();
      notify('success', 'Owner password updated cleanly.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not update password.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <section className="section">
        <div className="container">Loading owner workspace...</div>
      </section>
    );
  }

  if (!dashboard) {
    return (
      <section className="section-tight">
        <div className="container">
          <div style={{ marginBottom: 20 }}>
            <Link to="/" className="utility-link">
              <ArrowLeft size={16} />
              <span>Return to ABSM Holidays</span>
            </Link>
          </div>

          <div className="admin-login-grid">
            <div className="package-hero-wrap" style={{ marginBottom: 0 }}>
              <img
                src="/images/kashmir.webp"
                alt="Kashmir mountain valley — ABSM Holidays owner workspace"
              />
            </div>

            <form className="form-card" onSubmit={handleLogin}>
              <img
                src="/images/logo.webp"
                alt="ABSM Holidays"
                width={146}
                height={60}
                style={{ width: 146, height: 60, objectFit: 'contain', marginBottom: 14 }}
              />
              <p className="overline" style={{ marginBottom: 6 }}>
                Owner workspace
              </p>
              <h1 className="editorial-title" style={{ fontSize: '2.1rem', marginBottom: 10 }}>
                Sign in to manage ABSM Holidays
              </h1>
              <p style={{ marginTop: 0, color: 'var(--muted)' }}>
                Maintain destination packages, services, uploaded photos and customer inquiries
                without touching code.
              </p>

              {loginError && (
                <div className="alert alert-error" role="alert" style={{ marginBottom: 16 }}>
                  {loginError}
                </div>
              )}

              <div className="field-group" style={{ marginBottom: 14 }}>
                <label htmlFor="admin-user" className="field-label">
                  Owner username
                </label>
                <input
                  id="admin-user"
                  type="text"
                  className="field-control"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  required
                />
              </div>

              <div className="field-group" style={{ marginBottom: 20 }}>
                <label htmlFor="admin-pass" className="field-label">
                  Password
                </label>
                <input
                  id="admin-pass"
                  type="password"
                  className="field-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={loggingIn}
                style={{ width: '100%' }}
              >
                <Lock size={17} />
                <span>{loggingIn ? 'Signing in...' : 'Sign in'}</span>
              </button>
            </form>
          </div>
        </div>
      </section>
    );
  }

  const filteredInquiries =
    inquiryFilter === 'All'
      ? dashboard.inquiries
      : dashboard.inquiries.filter((i) => i.status === inquiryFilter);

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div
          style={{
            background: '#fdfcf9',
            padding: '8px 12px',
            borderRadius: 8,
            marginBottom: 12,
          }}
        >
          <img
            src="/images/logo.webp"
            alt="ABSM Holidays"
            width={140}
            height={57}
            style={{ width: 140, height: 57, objectFit: 'contain' }}
          />
        </div>

        <div
          style={{
            fontSize: '0.8125rem',
            color: 'rgba(255,255,255,0.72)',
            paddingInline: 8,
            marginBottom: 8,
          }}
        >
          Signed in as <strong style={{ color: '#fff' }}>{dashboard.user.username}</strong>
        </div>

        <button
          type="button"
          className={`admin-nav-btn${tab === 'overview' ? ' active' : ''}`}
          onClick={() => {
            setTab('overview');
            setEditingPkg(null);
            setEditingSvc(null);
          }}
        >
          <LayoutDashboard size={18} />
          <span>Dashboard</span>
        </button>

        <button
          type="button"
          className={`admin-nav-btn${tab === 'packages' ? ' active' : ''}`}
          onClick={() => {
            setTab('packages');
            setEditingSvc(null);
          }}
        >
          <MapIcon size={18} />
          <span>Packages ({dashboard.stats.totalPackages})</span>
        </button>

        <button
          type="button"
          className={`admin-nav-btn${tab === 'services' ? ' active' : ''}`}
          onClick={() => {
            setTab('services');
            setEditingPkg(null);
          }}
        >
          <Briefcase size={18} />
          <span>Services ({dashboard.stats.totalServices})</span>
        </button>

        <button
          type="button"
          className={`admin-nav-btn${tab === 'inquiries' ? ' active' : ''}`}
          onClick={() => {
            setTab('inquiries');
            setEditingPkg(null);
            setEditingSvc(null);
          }}
        >
          <Inbox size={18} />
          <span>
            Inquiries (
            {dashboard.stats.newInquiries > 0
              ? `${dashboard.stats.newInquiries} new`
              : dashboard.stats.totalInquiries}
            )
          </span>
        </button>

        <button
          type="button"
          className={`admin-nav-btn${tab === 'settings' ? ' active' : ''}`}
          onClick={() => {
            setTab('settings');
            setEditingPkg(null);
            setEditingSvc(null);
          }}
        >
          <SettingsIcon size={18} />
          <span>Settings</span>
        </button>

        <div
          style={{
            marginTop: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            paddingTop: 20,
          }}
        >
          <Link to="/" className="admin-nav-btn">
            <ArrowLeft size={18} />
            <span>View public site</span>
          </Link>
          <button type="button" className="admin-nav-btn" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <main className="admin-main">
        {toast && (
          <div
            className={`alert ${toast.kind === 'error' ? 'alert-error' : 'alert-success'}`}
            role="status"
            style={{ marginBottom: 20 }}
          >
            {toast.text}
          </div>
        )}

        {tab === 'overview' && (
          <div>
            <div className="section-header-row">
              <div>
                <p className="overline">Owner dashboard</p>
                <h1 className="editorial-title">Welcome, {dashboard.settings.ownerName}</h1>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    setTab('packages');
                    setEditingPkg(emptyPackage());
                  }}
                >
                  <Plus size={16} />
                  <span>Add package</span>
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setTab('services');
                    setEditingSvc(emptyService());
                  }}
                >
                  <Plus size={16} />
                  <span>Add service</span>
                </button>
              </div>
            </div>

            <div className="admin-stats-grid">
              <div className="stat-card">
                <span>Published packages</span>
                <strong>
                  {dashboard.stats.publishedPackages} / {dashboard.stats.totalPackages}
                </strong>
              </div>
              <div className="stat-card">
                <span>Published services</span>
                <strong>
                  {dashboard.stats.publishedServices} / {dashboard.stats.totalServices}
                </strong>
              </div>
              <div className="stat-card">
                <span>New inquiries</span>
                <strong>{dashboard.stats.newInquiries}</strong>
              </div>
              <div className="stat-card">
                <span>Total inquiries</span>
                <strong>{dashboard.stats.totalInquiries}</strong>
              </div>
            </div>

            <div className="section-header-row" style={{ marginBottom: 14 }}>
              <h2 className="section-title" style={{ fontSize: '1.35rem' }}>
                Recent inquiries
              </h2>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setTab('inquiries')}
              >
                Manage all inquiries
              </button>
            </div>

            {dashboard.inquiries.length === 0 ? (
              <div className="empty-state">
                <p style={{ margin: 0 }}>
                  No customer inquiries yet. New quote requests from the public form appear here
                  immediately.
                </p>
              </div>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Ref</th>
                      <th>Traveller</th>
                      <th>Interest</th>
                      <th>Group &amp; Date</th>
                      <th>Status</th>
                      <th>Received</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboard.inquiries.slice(0, 6).map((inq) => (
                      <tr key={inq.id}>
                        <td>
                          <strong>{inq.reference}</strong>
                        </td>
                        <td>
                          <div>{inq.name}</div>
                          <div style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>
                            {inq.phone}
                          </div>
                        </td>
                        <td>{inq.interest || 'General holiday'}</td>
                        <td>
                          {inq.travellers} pax{inq.travelDate ? ` · ${inq.travelDate}` : ''}
                        </td>
                        <td>
                          <strong>{inq.status}</strong>
                        </td>
                        <td>{formatDateShort(inq.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'packages' && (
          <div>
            <div className="section-header-row">
              <div>
                <p className="overline">Holiday catalogue</p>
                <h1 className="editorial-title">
                  {editingPkg
                    ? editingPkg.id
                      ? `Edit ${editingPkg.destination}`
                      : 'New holiday package'
                    : 'Packages'}
                </h1>
              </div>

              {!editingPkg ? (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setEditingPkg(emptyPackage())}
                >
                  <Plus size={16} />
                  <span>New package</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setEditingPkg(null)}
                >
                  Back to packages
                </button>
              )}
            </div>

            {editingPkg ? (
              <form className="form-card" onSubmit={handleSavePackage}>
                <div className="form-grid-2" style={{ marginBottom: 16 }}>
                  <div className="field-group">
                    <label htmlFor="pkg-dest" className="field-label">
                      Destination name *
                    </label>
                    <input
                      id="pkg-dest"
                      type="text"
                      className="field-control"
                      value={editingPkg.destination}
                      onChange={(e) =>
                        setEditingPkg({ ...editingPkg, destination: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="field-group">
                    <label htmlFor="pkg-title" className="field-label">
                      Package headline *
                    </label>
                    <input
                      id="pkg-title"
                      type="text"
                      className="field-control"
                      value={editingPkg.title}
                      onChange={(e) => setEditingPkg({ ...editingPkg, title: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-grid-2" style={{ marginBottom: 16 }}>
                  <div className="field-group">
                    <label htmlFor="pkg-cat" className="field-label">
                      Region category
                    </label>
                    <select
                      id="pkg-cat"
                      className="field-control"
                      value={editingPkg.category}
                      onChange={(e) =>
                        setEditingPkg({
                          ...editingPkg,
                          category: e.target.value as 'Domestic' | 'International',
                        })
                      }
                    >
                      {PACKAGE_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field-group">
                    <label htmlFor="pkg-style" className="field-label">
                      Travel style
                    </label>
                    <select
                      id="pkg-style"
                      className="field-control"
                      value={editingPkg.style}
                      onChange={(e) => setEditingPkg({ ...editingPkg, style: e.target.value })}
                    >
                      {PACKAGE_STYLES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-grid-2" style={{ marginBottom: 16 }}>
                  <div className="field-group">
                    <label htmlFor="pkg-days" className="field-label">
                      Days (Nights: {Math.max(0, Number(editingPkg.days) - 1)})
                    </label>
                    <input
                      id="pkg-days"
                      type="number"
                      min={1}
                      max={30}
                      className="field-control"
                      value={editingPkg.days}
                      onChange={(e) => {
                        const d = Math.max(1, Math.min(30, Number(e.target.value) || 1));
                        setEditingPkg({ ...editingPkg, days: d, nights: d - 1 });
                      }}
                    />
                  </div>

                  <div className="field-group">
                    <label htmlFor="pkg-route" className="field-label">
                      Route (e.g. Kochi → Munnar → Alleppey) *
                    </label>
                    <input
                      id="pkg-route"
                      type="text"
                      className="field-control"
                      value={editingPkg.route}
                      onChange={(e) => setEditingPkg({ ...editingPkg, route: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="field-group" style={{ marginBottom: 16 }}>
                  <label htmlFor="pkg-summary" className="field-label">
                    Detail page overview (shown on itinerary page, hidden on card) *
                  </label>
                  <textarea
                    id="pkg-summary"
                    rows={3}
                    className="field-control"
                    value={editingPkg.summary}
                    onChange={(e) => setEditingPkg({ ...editingPkg, summary: e.target.value })}
                    required
                  />
                </div>

                <div className="info-box" style={{ marginBottom: 18 }}>
                  <h3 style={{ marginBottom: 10 }}>Destination image</h3>
                  <div className="form-grid-2" style={{ alignItems: 'center' }}>
                    <div>
                      <label htmlFor="pkg-img" className="field-label">
                        Image path or HTTPS URL
                      </label>
                      <input
                        id="pkg-img"
                        type="text"
                        className="field-control"
                        value={editingPkg.image}
                        onChange={(e) => setEditingPkg({ ...editingPkg, image: e.target.value })}
                        style={{ marginBottom: 10 }}
                        required
                      />
                      <label className="btn btn-outline btn-sm" style={{ display: 'inline-flex' }}>
                        <Upload size={16} />
                        <span>{uploading ? 'Uploading...' : 'Upload JPEG / PNG / WebP'}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="sr-only"
                          onChange={(e: ChangeEvent<HTMLInputElement>) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              void uploadImageFile(f, (url) =>
                                setEditingPkg((prev) => (prev ? { ...prev, image: url } : prev)),
                              );
                            }
                          }}
                        />
                      </label>
                    </div>
                    {editingPkg.image && (
                      <img
                        src={editingPkg.image}
                        alt="Package preview"
                        style={{
                          width: '100%',
                          maxHeight: 150,
                          objectFit: 'cover',
                          borderRadius: 8,
                          border: '1px solid var(--border)',
                        }}
                      />
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', marginBottom: 20 }}>
                  <label className="consent-row">
                    <input
                      type="checkbox"
                      checked={editingPkg.published}
                      onChange={(e) =>
                        setEditingPkg({ ...editingPkg, published: e.target.checked })
                      }
                    />
                    <span>Published on public site</span>
                  </label>
                  <label className="consent-row">
                    <input
                      type="checkbox"
                      checked={editingPkg.featured}
                      onChange={(e) => setEditingPkg({ ...editingPkg, featured: e.target.checked })}
                    />
                    <span>Featured on homepage</span>
                  </label>
                </div>

                <div className="info-box" style={{ marginBottom: 18 }}>
                  <div className="section-header-row" style={{ marginBottom: 12 }}>
                    <h3 style={{ margin: 0 }}>Day-by-day plan</h3>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() =>
                        setEditingPkg({
                          ...editingPkg,
                          itinerary: [
                            ...editingPkg.itinerary,
                            {
                              day: editingPkg.itinerary.length + 1,
                              title: '',
                              description: '',
                            },
                          ],
                        })
                      }
                    >
                      <Plus size={15} />
                      <span>Add day</span>
                    </button>
                  </div>

                  {editingPkg.itinerary.map((item: ItineraryDay, idx: number) => (
                    <div
                      key={idx}
                      style={{
                        padding: 12,
                        border: '1px solid var(--border)',
                        borderRadius: 8,
                        marginBottom: 10,
                      }}
                    >
                      <div
                        style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 8 }}
                      >
                        <strong style={{ minWidth: 56 }}>Day {idx + 1}</strong>
                        <input
                          type="text"
                          className="field-control"
                          value={item.title}
                          onChange={(e) => {
                            const next = [...editingPkg.itinerary];
                            next[idx] = { ...next[idx], day: idx + 1, title: e.target.value };
                            setEditingPkg({ ...editingPkg, itinerary: next });
                          }}
                          placeholder="Day headline"
                          required
                        />
                        {editingPkg.itinerary.length > 1 && (
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            aria-label={`Remove day ${idx + 1}`}
                            onClick={() => {
                              const next = editingPkg.itinerary
                                .filter((_, i) => i !== idx)
                                .map((d, i) => ({ ...d, day: i + 1 }));
                              setEditingPkg({ ...editingPkg, itinerary: next });
                            }}
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                      <textarea
                        rows={2}
                        className="field-control"
                        value={item.description}
                        onChange={(e) => {
                          const next = [...editingPkg.itinerary];
                          next[idx] = { ...next[idx], day: idx + 1, description: e.target.value };
                          setEditingPkg({ ...editingPkg, itinerary: next });
                        }}
                        placeholder="Day itinerary details..."
                        required
                      />
                    </div>
                  ))}
                </div>

                <div className="form-grid-2" style={{ marginBottom: 16 }}>
                  <div className="field-group">
                    <label htmlFor="pkg-inc" className="field-label">
                      Inclusions (one per line)
                    </label>
                    <textarea
                      id="pkg-inc"
                      rows={4}
                      className="field-control"
                      value={editingPkg.inclusions.join('\n')}
                      onChange={(e) =>
                        setEditingPkg({ ...editingPkg, inclusions: e.target.value.split('\n') })
                      }
                    />
                  </div>

                  <div className="field-group">
                    <label htmlFor="pkg-exc" className="field-label">
                      Exclusions (one per line)
                    </label>
                    <textarea
                      id="pkg-exc"
                      rows={4}
                      className="field-control"
                      value={editingPkg.exclusions.join('\n')}
                      onChange={(e) =>
                        setEditingPkg({ ...editingPkg, exclusions: e.target.value.split('\n') })
                      }
                    />
                  </div>
                </div>

                <div className="field-group" style={{ marginBottom: 20 }}>
                  <label htmlFor="pkg-notes" className="field-label">
                    Travel &amp; planning notes
                  </label>
                  <textarea
                    id="pkg-notes"
                    rows={2}
                    className="field-control"
                    value={editingPkg.notes}
                    onChange={(e) => setEditingPkg({ ...editingPkg, notes: e.target.value })}
                  />
                </div>

                <div style={{ display: 'flex', gap: 12 }}>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Saving...' : 'Save package'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setEditingPkg(null)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Destination</th>
                      <th>Category</th>
                      <th>Duration</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboard.packages.map((pkg) => (
                      <tr key={pkg.id}>
                        <td>
                          <strong>{pkg.destination}</strong>
                          <div style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>
                            {pkg.route}
                          </div>
                        </td>
                        <td>
                          {pkg.category} · {pkg.style}
                        </td>
                        <td>{formatDuration(pkg.days, pkg.nights)}</td>
                        <td>
                          <span
                            className="pill-btn"
                            style={{
                              background: pkg.published ? '#edf5ef' : '#fdf0ec',
                              borderColor: 'transparent',
                            }}
                          >
                            {pkg.published ? 'Published' : 'Draft'}
                          </span>
                          {pkg.featured && (
                            <span
                              style={{
                                marginLeft: 6,
                                fontSize: '0.8125rem',
                                color: 'var(--accent)',
                                fontWeight: 600,
                              }}
                            >
                              Featured
                            </span>
                          )}
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => setEditingPkg(pkg)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => void handleQuickTogglePackage(pkg)}
                            >
                              {pkg.published ? 'Set draft' : 'Publish'}
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              aria-label={`Delete ${pkg.destination}`}
                              onClick={() => void handleDeletePackage(pkg)}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'services' && (
          <div>
            <div className="section-header-row">
              <div>
                <p className="overline">Travel desk</p>
                <h1 className="editorial-title">
                  {editingSvc
                    ? editingSvc.id
                      ? `Edit ${editingSvc.name}`
                      : 'New service'
                    : 'Services'}
                </h1>
              </div>

              {!editingSvc ? (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setEditingSvc(emptyService())}
                >
                  <Plus size={16} />
                  <span>New service</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setEditingSvc(null)}
                >
                  Back to services
                </button>
              )}
            </div>

            {editingSvc ? (
              <form className="form-card" onSubmit={handleSaveService}>
                <div className="form-grid-2" style={{ marginBottom: 16 }}>
                  <div className="field-group">
                    <label htmlFor="svc-name" className="field-label">
                      Service name *
                    </label>
                    <input
                      id="svc-name"
                      type="text"
                      className="field-control"
                      value={editingSvc.name}
                      onChange={(e) => setEditingSvc({ ...editingSvc, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="field-group">
                    <label htmlFor="svc-icon" className="field-label">
                      Icon
                    </label>
                    <select
                      id="svc-icon"
                      className="field-control"
                      value={editingSvc.icon}
                      onChange={(e) => setEditingSvc({ ...editingSvc, icon: e.target.value })}
                    >
                      {SERVICE_ICONS.map((icon) => (
                        <option key={icon} value={icon}>
                          {icon}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="field-group" style={{ marginBottom: 16 }}>
                  <label htmlFor="svc-sub" className="field-label">
                    Subtitle *
                  </label>
                  <input
                    id="svc-sub"
                    type="text"
                    className="field-control"
                    value={editingSvc.subtitle}
                    onChange={(e) => setEditingSvc({ ...editingSvc, subtitle: e.target.value })}
                    required
                  />
                </div>

                <div className="field-group" style={{ marginBottom: 16 }}>
                  <label htmlFor="svc-desc" className="field-label">
                    Description *
                  </label>
                  <textarea
                    id="svc-desc"
                    rows={3}
                    className="field-control"
                    value={editingSvc.description}
                    onChange={(e) => setEditingSvc({ ...editingSvc, description: e.target.value })}
                    required
                  />
                </div>

                <div className="field-group" style={{ marginBottom: 16 }}>
                  <label htmlFor="svc-assist" className="field-label">
                    Assistance offered (one per line) *
                  </label>
                  <textarea
                    id="svc-assist"
                    rows={4}
                    className="field-control"
                    value={editingSvc.assistance.join('\n')}
                    onChange={(e) =>
                      setEditingSvc({ ...editingSvc, assistance: e.target.value.split('\n') })
                    }
                    required
                  />
                </div>

                <div className="info-box" style={{ marginBottom: 18 }}>
                  <h3 style={{ marginBottom: 10 }}>Service image</h3>
                  <div className="form-grid-2" style={{ alignItems: 'center' }}>
                    <div>
                      <label htmlFor="svc-img" className="field-label">
                        Image path or HTTPS URL
                      </label>
                      <input
                        id="svc-img"
                        type="text"
                        className="field-control"
                        value={editingSvc.image}
                        onChange={(e) => setEditingSvc({ ...editingSvc, image: e.target.value })}
                        style={{ marginBottom: 10 }}
                        required
                      />
                      <label className="btn btn-outline btn-sm" style={{ display: 'inline-flex' }}>
                        <Upload size={16} />
                        <span>{uploading ? 'Uploading...' : 'Upload JPEG / PNG / WebP'}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="sr-only"
                          onChange={(e: ChangeEvent<HTMLInputElement>) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              void uploadImageFile(f, (url) =>
                                setEditingSvc((prev) => (prev ? { ...prev, image: url } : prev)),
                              );
                            }
                          }}
                        />
                      </label>
                    </div>
                    {editingSvc.image && (
                      <img
                        src={editingSvc.image}
                        alt="Service preview"
                        style={{
                          width: '100%',
                          maxHeight: 140,
                          objectFit: 'cover',
                          borderRadius: 8,
                          border: '1px solid var(--border)',
                        }}
                      />
                    )}
                  </div>
                </div>

                <label className="consent-row" style={{ marginBottom: 20 }}>
                  <input
                    type="checkbox"
                    checked={editingSvc.published}
                    onChange={(e) => setEditingSvc({ ...editingSvc, published: e.target.checked })}
                  />
                  <span>Published on public site</span>
                </label>

                <div style={{ display: 'flex', gap: 12 }}>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Saving...' : 'Save service'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setEditingSvc(null)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Service</th>
                      <th>Subtitle</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboard.services.map((svc) => (
                      <tr key={svc.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <ServiceIcon name={svc.icon} size={18} />
                            <strong>{svc.name}</strong>
                          </div>
                        </td>
                        <td>{svc.subtitle}</td>
                        <td>{svc.published ? 'Published' : 'Draft'}</td>
                        <td>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => setEditingSvc(svc)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              aria-label={`Delete ${svc.name}`}
                              onClick={() => void handleDeleteService(svc)}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'inquiries' && (
          <div>
            <div className="section-header-row">
              <div>
                <p className="overline">Customer requests</p>
                <h1 className="editorial-title">Inquiries inbox</h1>
              </div>

              <div className="filter-controls" style={{ justifyContent: 'flex-end' }}>
                {['All', ...INQUIRY_STATUSES].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`pill-btn${inquiryFilter === st ? ' active' : ''}`}
                    onClick={() => setInquiryFilter(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {filteredInquiries.length === 0 ? (
              <div className="empty-state">
                <p style={{ margin: 0 }}>No inquiries in "{inquiryFilter}" status.</p>
              </div>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Ref &amp; Date</th>
                      <th>Customer</th>
                      <th>Trip / Service Details</th>
                      <th>Status</th>
                      <th>Contact &amp; Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredInquiries.map((inq) => (
                      <tr key={inq.id}>
                        <td>
                          <strong>{inq.reference}</strong>
                          <div style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>
                            {formatDateShort(inq.createdAt)}
                          </div>
                        </td>
                        <td>
                          <strong>{inq.name}</strong>
                          <div>{inq.phone}</div>
                          {inq.email && (
                            <div style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>
                              {inq.email}
                            </div>
                          )}
                        </td>
                        <td>
                          <div>
                            <strong>{inq.interest || 'General enquiry'}</strong>
                          </div>
                          <div style={{ fontSize: '0.875rem' }}>
                            {inq.travellers} {inq.travellers === 1 ? 'traveller' : 'travellers'}
                            {inq.travelDate ? ` · ${inq.travelDate}` : ''}
                          </div>
                          {inq.notes && (
                            <p
                              style={{
                                margin: '6px 0 0',
                                fontSize: '0.875rem',
                                color: 'var(--muted)',
                              }}
                            >
                              {inq.notes}
                            </p>
                          )}
                        </td>
                        <td>
                          <label htmlFor={`inq-st-${inq.id}`} className="sr-only">
                            Status for {inq.reference}
                          </label>
                          <select
                            id={`inq-st-${inq.id}`}
                            className="field-control"
                            style={{ minHeight: 38, padding: '4px 10px' }}
                            value={inq.status}
                            onChange={(e) =>
                              void handleInquiryStatus(
                                inq.id,
                                e.target.value as InquiryRecord['status'],
                              )
                            }
                          >
                            {INQUIRY_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            <a
                              href={`tel:${inq.phone}`}
                              className="btn btn-outline btn-sm"
                              aria-label={`Call ${inq.name}`}
                            >
                              <Phone size={15} />
                            </a>
                            <a
                              href={buildWhatsAppUrl(
                                inq.phone.replace(/[^\d]/g, ''),
                                `Hello ${inq.name}, this is ${dashboard.settings.ownerName} from ABSM Holidays following up on your ${inq.interest || 'holiday'} enquiry (${inq.reference}).`,
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-outline btn-sm"
                              aria-label={`WhatsApp ${inq.name}`}
                            >
                              <MessageCircle size={15} />
                            </a>
                            {inq.email && (
                              <a
                                href={buildMailtoUrl(
                                  inq.email,
                                  `Your ABSM Holidays quote (${inq.reference})`,
                                )}
                                className="btn btn-outline btn-sm"
                              >
                                Email
                              </a>
                            )}
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              aria-label={`Delete inquiry ${inq.reference}`}
                              onClick={() => void handleDeleteInquiry(inq)}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'settings' && settingsForm && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
            <div>
              <p className="overline">Business configuration</p>
              <h1 className="editorial-title">Settings &amp; owner access</h1>
            </div>

            <form className="form-card" onSubmit={handleSaveSettings}>
              <h2 className="section-title" style={{ fontSize: '1.35rem', marginBottom: 16 }}>
                Brand, contacts &amp; story
              </h2>

              <div className="form-grid-2" style={{ marginBottom: 14 }}>
                <div className="field-group">
                  <label htmlFor="set-bname" className="field-label">
                    Business name
                  </label>
                  <input
                    id="set-bname"
                    type="text"
                    className="field-control"
                    value={settingsForm.businessName}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, businessName: e.target.value })
                    }
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="set-tagline" className="field-label">
                    Tagline
                  </label>
                  <input
                    id="set-tagline"
                    type="text"
                    className="field-control"
                    value={settingsForm.tagline}
                    onChange={(e) => setSettingsForm({ ...settingsForm, tagline: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid-2" style={{ marginBottom: 14 }}>
                <div className="field-group">
                  <label htmlFor="set-owner" className="field-label">
                    Owner name
                  </label>
                  <input
                    id="set-owner"
                    type="text"
                    className="field-control"
                    value={settingsForm.ownerName}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, ownerName: e.target.value })
                    }
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="set-role" className="field-label">
                    Owner role
                  </label>
                  <input
                    id="set-role"
                    type="text"
                    className="field-control"
                    value={settingsForm.ownerRole}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, ownerRole: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="form-grid-2" style={{ marginBottom: 14 }}>
                <div className="field-group">
                  <label htmlFor="set-phone-disp" className="field-label">
                    Phone display
                  </label>
                  <input
                    id="set-phone-disp"
                    type="text"
                    className="field-control"
                    value={settingsForm.phoneDisplay}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, phoneDisplay: e.target.value })
                    }
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="set-wa" className="field-label">
                    WhatsApp number (digits with country code)
                  </label>
                  <input
                    id="set-wa"
                    type="text"
                    className="field-control"
                    value={settingsForm.whatsappNumber}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="form-grid-2" style={{ marginBottom: 14 }}>
                <div className="field-group">
                  <label htmlFor="set-email" className="field-label">
                    Inquiry email
                  </label>
                  <input
                    id="set-email"
                    type="email"
                    className="field-control"
                    value={settingsForm.email}
                    onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="set-hours" className="field-label">
                    Office hours
                  </label>
                  <input
                    id="set-hours"
                    type="text"
                    className="field-control"
                    value={settingsForm.officeHours}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, officeHours: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="field-group" style={{ marginBottom: 14 }}>
                <label htmlFor="set-story" className="field-label">
                  Owner story
                </label>
                <textarea
                  id="set-story"
                  rows={4}
                  className="field-control"
                  value={settingsForm.ownerStory}
                  onChange={(e) => setSettingsForm({ ...settingsForm, ownerStory: e.target.value })}
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save business settings'}
              </button>
            </form>

            <form className="form-card" onSubmit={handleChangePassword}>
              <h2 className="section-title" style={{ fontSize: '1.35rem', marginBottom: 16 }}>
                Update owner password
              </h2>

              <div className="form-grid-2" style={{ marginBottom: 14 }}>
                <div className="field-group">
                  <label htmlFor="pw-cur" className="field-label">
                    Current password
                  </label>
                  <input
                    id="pw-cur"
                    type="password"
                    className="field-control"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="pw-new" className="field-label">
                    New password (min 10 characters)
                  </label>
                  <input
                    id="pw-new"
                    type="password"
                    minLength={10}
                    className="field-control"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="field-group" style={{ marginBottom: 18, maxWidth: 360 }}>
                <label htmlFor="pw-conf" className="field-label">
                  Confirm new password
                </label>
                <input
                  id="pw-conf"
                  type="password"
                  minLength={10}
                  className="field-control"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn btn-olive" disabled={saving}>
                Update password
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
