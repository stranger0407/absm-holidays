import { useEffect, useState } from 'react';

export type PackageCategory = 'Domestic' | 'International';

export interface ItineraryDay {
  day: number;
  title: string;
  description: string;
}

export interface HolidayPackage {
  id: string;
  category: PackageCategory;
  destination: string;
  title: string;
  days: number;
  nights: number;
  route: string;
  style: string;
  summary: string;
  image: string;
  featured: boolean;
  published: boolean;
  sortOrder: number;
  itinerary: ItineraryDay[];
  inclusions: string[];
  exclusions: string[];
  notes: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface TravelService {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  icon: string;
  assistance: string[];
  image: string;
  published: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface TravelMood {
  id: string;
  label: string;
  caption: string;
  styles: string[];
  image: string;
}

export interface SiteSettings {
  businessName: string;
  tagline: string;
  ownerName: string;
  ownerRole: string;
  phoneDisplay: string;
  phoneHref: string;
  whatsappNumber: string;
  email: string;
  location: string;
  officeHours: string;
  heroOverline: string;
  heroLead: string;
  ownerStory: string;
  responsePromise: string;
  imageDisclosure: string;
}

export interface InquiryRecord {
  id: string;
  reference: string;
  name: string;
  phone: string;
  email: string;
  interest: string;
  travelDate: string;
  travellers: number;
  notes: string;
  consent: boolean;
  status: 'New' | 'Contacted' | 'Planning' | 'Closed';
  createdAt: string;
  updatedAt: string;
}

export interface BootstrapPayload {
  settings: SiteSettings;
  packages: HolidayPackage[];
  services: TravelService[];
  moods: TravelMood[];
  categories: PackageCategory[];
  styles: string[];
}

export const SAVED_STORAGE_KEY = 'absm-saved-trips';
const SAVED_EVENT = 'absm-saved-updated';

export function readSavedIds(): string[] {
  try {
    const raw = window.localStorage.getItem(SAVED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(
      new Set(parsed.filter((v): v is string => typeof v === 'string' && v.length > 0)),
    );
  } catch {
    return [];
  }
}

export function writeSavedIds(ids: string[]): string[] {
  const unique = Array.from(new Set(ids));
  try {
    window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(unique));
  } catch {
    // Ignore storage quota errors in restricted contexts
  }
  window.dispatchEvent(new CustomEvent(SAVED_EVENT, { detail: unique }));
  return unique;
}

export function useSavedTrips() {
  const [savedIds, setSavedIds] = useState<string[]>(() => readSavedIds());

  useEffect(() => {
    const sync = () => setSavedIds(readSavedIds());
    const onStorage = (ev: StorageEvent) => {
      if (ev.key === null || ev.key === SAVED_STORAGE_KEY) sync();
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener(SAVED_EVENT, sync);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(SAVED_EVENT, sync);
    };
  }, []);

  const toggleSaved = (id: string) => {
    const current = readSavedIds();
    const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
    setSavedIds(writeSavedIds(next));
  };

  const isSaved = (id: string) => savedIds.includes(id);

  return { savedIds, toggleSaved, isSaved };
}

export function buildWhatsAppUrl(whatsappNumber: string, text: string): string {
  const cleanDigits = whatsappNumber.replace(/[^\d]/g, '') || '919924344033';
  return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(text)}`;
}

export function buildMailtoUrl(email: string, subject: string, body = ''): string {
  const params = new URLSearchParams();
  if (subject) params.set('subject', subject);
  if (body) params.set('body', body);
  const query = params.toString();
  return `mailto:${email}${query ? `?${query}` : ''}`;
}

export function buildShortlistWhatsAppText(packages: HolidayPackage[], ownerName: string): string {
  if (packages.length === 0) {
    return `Hello ${ownerName}, I'd like help planning a holiday with ABSM Holidays.`;
  }
  const lines = packages.map(
    (pkg, index) =>
      `${index + 1}. ${pkg.destination} (${pkg.days} days · ${pkg.nights} nights — ${pkg.route})`,
  );
  return [
    `Hello ${ownerName}, I shortlisted these trips on ABSM Holidays and would like a personal quote:`,
    '',
    ...lines,
  ].join('\n');
}

export async function apiRequest<T>(
  url: string,
  options: { method?: string; body?: unknown; csrf?: string } = {},
): Promise<T> {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (options.csrf) {
    headers['x-csrf-token'] = options.csrf;
  }
  const res = await fetch(url, {
    method: options.method || 'GET',
    credentials: 'same-origin',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export function formatDuration(days: number, nights?: number): string {
  const n = nights ?? Math.max(0, days - 1);
  return `${days} ${days === 1 ? 'day' : 'days'} · ${n} ${n === 1 ? 'night' : 'nights'}`;
}

export function formatDateShort(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
