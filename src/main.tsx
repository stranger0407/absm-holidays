import { StrictMode, useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AdminPage } from './Admin.tsx';
import { SiteFooter, SiteHeader, WhatsAppWidget } from './components.tsx';
import { apiRequest, useSavedTrips, type BootstrapPayload } from './lib.ts';
import {
  AboutPage,
  ContactPage,
  DestinationsPage,
  HomePage,
  PackageDetailPage,
  PrivacyPage,
  ServiceDetailPage,
  ServicesPage,
  TermsPage,
} from './Public.tsx';
import './styles.css';

function AppShell() {
  const [data, setData] = useState<BootstrapPayload | null>(null);
  const [error, setError] = useState('');
  const { savedIds, toggleSaved, isSaved } = useSavedTrips();
  const location = useLocation();

  const loadBootstrap = useCallback(async () => {
    try {
      const payload = await apiRequest<BootstrapPayload>('/api/bootstrap');
      setData(payload);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load website catalogue.');
    }
  }, []);

  useEffect(() => {
    void loadBootstrap();
  }, [loadBootstrap]);

  useEffect(() => {
    if (!location.pathname.startsWith('/admin')) {
      window.scrollTo(0, 0);
    }
  }, [location.pathname]);

  if (error && !data) {
    return (
      <div className="container" style={{ paddingBlock: 72 }}>
        <div className="alert alert-error">
          <strong>Could not connect to ABSM Holidays server:</strong> {error}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="container" style={{ paddingBlock: 72, color: 'var(--muted)' }}>
        Loading ABSM Holidays...
      </div>
    );
  }

  const isAdminRoute = location.pathname.startsWith('/admin');

  if (isAdminRoute) {
    return (
      <Routes>
        <Route path="/admin/*" element={<AdminPage onPublicRefresh={loadBootstrap} />} />
      </Routes>
    );
  }

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <SiteHeader settings={data.settings} savedCount={savedIds.length} />

      <main id="main-content">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                data={data}
                savedIds={savedIds}
                isSaved={isSaved}
                toggleSaved={toggleSaved}
              />
            }
          />
          <Route
            path="/destinations"
            element={
              <DestinationsPage
                data={data}
                savedIds={savedIds}
                isSaved={isSaved}
                toggleSaved={toggleSaved}
              />
            }
          />
          <Route
            path="/package/:id"
            element={<PackageDetailPage data={data} isSaved={isSaved} toggleSaved={toggleSaved} />}
          />
          <Route path="/services" element={<ServicesPage data={data} />} />
          <Route path="/service/:id" element={<ServiceDetailPage data={data} />} />
          <Route path="/about" element={<AboutPage data={data} />} />
          <Route path="/contact" element={<ContactPage data={data} />} />
          <Route path="/privacy" element={<PrivacyPage data={data} />} />
          <Route path="/terms" element={<TermsPage data={data} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <SiteFooter settings={data.settings} />
      <WhatsAppWidget settings={data.settings} />
    </>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  </StrictMode>,
);
