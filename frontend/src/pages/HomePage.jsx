import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bike,
  BookOpen,
  Calculator,
  CheckCircle2,
  Compass,
  FlaskConical,
  LampDesk,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { CAMPUSES, CATEGORIES } from '../lib/constants';
import { useAuth } from '../context/AuthContext';
import { ListingCard } from '../components/ListingCard';

const CATEGORY_ICONS = {
  textbooks: BookOpen,
  calculators: Calculator,
  lab_kits: FlaskConical,
  drawing_tools: Compass,
  cycles: Bike,
  hostel_essentials: LampDesk,
};

export function HomePage() {
  const { selectedCampus } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [listings, setListings] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  // Pilot signup form state
  const [pilotForm, setPilotForm] = useState({
    name: '',
    email: '',
    campusId: 'ncu-gurugram',
    roleInterest: 'both',
    note: '',
  });
  const [pilotStatus, setPilotStatus] = useState({ type: '', message: '' });
  const [pilotSubmitting, setPilotSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const campusParam = selectedCampus && selectedCampus !== 'all' ? `&campusId=${selectedCampus}` : '';
    Promise.all([
      apiRequest(`/api/listings?status=available${campusParam}`),
      apiRequest('/api/meta'),
    ])
      .then(([listRes, metaRes]) => {
        if (!active) return;
        setListings(listRes.listings.slice(0, 6));
        setStats(metaRes.stats);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedCampus]);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/browse?q=${encodeURIComponent(q)}` : '/browse');
  };

  const handlePilotSubmit = async (e) => {
    e.preventDefault();
    setPilotSubmitting(true);
    setPilotStatus({ type: '', message: '' });
    try {
      await apiRequest('/api/pilot-signups', {
        method: 'POST',
        body: pilotForm,
      });
      setPilotStatus({
        type: 'success',
        message: 'You are on the Gurugram campus pilot list! We will notify you with pilot updates.',
      });
      setPilotForm({ name: '', email: '', campusId: 'ncu-gurugram', roleInterest: 'both', note: '' });
    } catch (err) {
      setPilotStatus({ type: 'error', message: err.message });
    } finally {
      setPilotSubmitting(false);
    }
  };

  return (
    <div>
      {toast && (
        <div className="fixed bottom-20 right-4 z-50 rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-semibold text-white shadow-lg sm:bottom-6">
          {toast}
        </div>
      )}

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-navy-900 text-white">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-teal-600/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-amber-500/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:grid lg:grid-cols-12 lg:items-center lg:gap-10">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-3 py-1 text-xs font-semibold text-teal-200">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              Campus Circular Economy · Starting in Gurugram
            </div>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              Buy less. Reuse more.{' '}
              <span className="text-amber-400">Save on campus.</span>
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
              A student-focused marketplace to buy, sell, or give away used textbooks,
              calculators, lab kits, drawing tools, and hostel essentials within your own campus —
              instead of digging through scattered chat groups.
            </p>

            {/* Quick Search */}
            <form onSubmit={handleSearch} className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search calculators, B.S. Grewal, lab coat, cycle..."
                  className="w-full rounded-xl border border-navy-700 bg-white py-3 pl-10 pr-4 text-sm text-navy-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/30"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-teal-500"
              >
                Search Campus
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/browse"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-navy-950 transition hover:bg-amber-400"
              >
                Browse Listings
              </Link>
              <Link
                to="/sell"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                Sell or Give Away an Item
              </Link>
              <Link
                to="/how-it-works"
                className="text-sm font-semibold text-teal-200 underline-offset-4 hover:underline"
              >
                3-Min Live Demo Flow →
              </Link>
            </div>
          </div>

          {/* Right Summary Card */}
          <div className="mt-8 rounded-2xl border border-white/15 bg-navy-800/80 p-5 backdrop-blur-sm lg:col-span-5 lg:mt-0">
            <h2 className="text-sm font-bold uppercase tracking-wider text-teal-300">
              Why KitLoop instead of group chats?
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-200">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                <span>
                  <strong className="text-white">Structured listings:</strong> Clear price, photos,
                  required item condition, and seller details upfront.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                <span>
                  <strong className="text-white">Visible item status:</strong> Know immediately if
                  an item is Available, Reserved, Sold, or Given Away.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                <span>
                  <strong className="text-white">Public campus handovers:</strong> Agree to meet at
                  the library, cafeteria, or main gate — inspect before paying.
                </span>
              </li>
            </ul>

            {stats && (
              <div className="mt-5 grid grid-cols-3 gap-2 border-t border-white/10 pt-4 text-center">
                <div className="rounded-xl bg-navy-900/70 p-2.5">
                  <div className="text-xl font-extrabold tabular-nums text-amber-400">
                    {stats.availableListings}
                  </div>
                  <div className="text-[11px] text-slate-300">Available Items</div>
                </div>
                <div className="rounded-xl bg-navy-900/70 p-2.5">
                  <div className="text-xl font-extrabold tabular-nums text-teal-300">
                    {stats.freeListings}
                  </div>
                  <div className="text-[11px] text-slate-300">Free Giveaways</div>
                </div>
                <div className="rounded-xl bg-navy-900/70 p-2.5">
                  <div className="text-xl font-extrabold tabular-nums text-white">
                    {stats.totalRequests}
                  </div>
                  <div className="text-[11px] text-slate-300">Interest Requests</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Categories Strip */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-extrabold text-navy-900 sm:text-2xl">
              Browse by Campus Category
            </h2>
            <p className="text-sm text-slate-600">
              Semester-specific essentials passed on by fellow students.
            </p>
          </div>
          <Link
            to="/browse"
            className="text-sm font-bold text-teal-700 hover:text-teal-600"
          >
            View all →
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.filter((c) => c.id !== 'other').map((cat) => {
            const Icon = CATEGORY_ICONS[cat.id] || BookOpen;
            return (
              <Link
                key={cat.id}
                to={`/browse?category=${cat.id}`}
                className="group flex flex-col items-start gap-2.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-teal-400 hover:bg-teal-50/40"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-50 text-navy-900 transition group-hover:bg-teal-600 group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-sm font-bold text-navy-900">{cat.label}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured / Recent Listings */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-navy-900 sm:text-2xl">
              Available on Campus
            </h2>
            <p className="text-sm text-slate-600">
              Sample listings are clearly marked as <span className="font-semibold text-navy-900">Demo Listing</span>.
            </p>
          </div>
          <Link
            to="/browse"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-navy-900 shadow-sm hover:border-teal-400"
          >
            Explore Full Catalogue
            <ArrowRight className="h-4 w-4 text-teal-600" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-base font-bold text-navy-900">
              No available listings for this campus filter yet.
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Switch to &ldquo;All Gurugram Campuses&rdquo; or be the first student to post an item!
            </p>
            <Link
              to="/sell"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2 text-sm font-bold text-white"
            >
              List an Item
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((item) => (
              <ListingCard
                key={item.id}
                listing={item}
                onSavedChange={(msg) => {
                  setToast(msg);
                  setTimeout(() => setToast(''), 2500);
                }}
              />
            ))}
          </div>
        )}
      </section>

      {/* How it Works Strip */}
      <section className="border-y border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
              Simple Campus Flow
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-navy-900">How KitLoop Works</h2>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: '1',
                title: 'Sign in & select campus',
                desc: 'Pick your Gurugram campus so you only discover items nearby.',
              },
              {
                step: '2',
                title: 'List or search with condition',
                desc: 'Sellers add photos, required condition, price (or ₹0 free), and a handover spot.',
              },
              {
                step: '3',
                title: 'Send an interest request',
                desc: 'Buyers send a quick message; sellers accept, decline, or suggest a time.',
              },
              {
                step: '4',
                title: 'Meet on campus & update status',
                desc: 'Inspect the item at a public campus spot, then mark Reserved, Sold, or Given Away.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900 text-sm font-extrabold text-amber-400">
                  {item.step}
                </div>
                <h3 className="mt-3 text-base font-bold text-navy-900">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pilot Waitlist & Safety Reminder */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-6 lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-bold text-teal-700 shadow-sm">
              <ShieldCheck className="h-4 w-4" />
              Trust &amp; Honest MVP Limitations
            </div>
            <h3 className="mt-4 text-xl font-extrabold text-navy-900">
              Built for transparent campus handovers
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                Meet only at public campus spots (Library, Canteen, Main Gate) during daytime.
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                Inspect textbooks, calculators, and cycles in person before paying.
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                No escrow, delivery, or in-app payment in the pilot MVP. Report suspicious listings anytime.
              </li>
            </ul>
            <Link
              to="/safety"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-navy-900 hover:text-teal-700"
            >
              Read full campus safety guide →
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
            <h3 className="text-xl font-extrabold text-navy-900">
              Join the Gurugram Campus Pilot
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Want KitLoop active at your hostel, department, or student club? Leave your campus details below.
            </p>

            <form onSubmit={handlePilotSubmit} className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-navy-900">Your Name *</label>
                <input
                  type="text"
                  required
                  value={pilotForm.name}
                  onChange={(e) => setPilotForm({ ...pilotForm, name: e.target.value })}
                  placeholder="e.g., Ananya Verma"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-navy-900">Email *</label>
                <input
                  type="email"
                  required
                  value={pilotForm.email}
                  onChange={(e) => setPilotForm({ ...pilotForm, email: e.target.value })}
                  placeholder="student@campus.edu"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-navy-900">Campus *</label>
                <select
                  value={pilotForm.campusId}
                  onChange={(e) => setPilotForm({ ...pilotForm, campusId: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                >
                  {CAMPUSES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-navy-900">Interested In</label>
                <select
                  value={pilotForm.roleInterest}
                  onChange={(e) => setPilotForm({ ...pilotForm, roleInterest: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                >
                  <option value="both">Buying &amp; Selling</option>
                  <option value="buyer">Finding used essentials</option>
                  <option value="seller">Selling / giving away gear</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-navy-900">
                  What items do you need or want to pass on? (Optional)
                </label>
                <input
                  type="text"
                  value={pilotForm.note}
                  onChange={(e) => setPilotForm({ ...pilotForm, note: e.target.value })}
                  placeholder="e.g., 2nd semester textbooks, scientific calculator, hostel kettle"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                />
              </div>

              {pilotStatus.message && (
                <div
                  className={`sm:col-span-2 rounded-xl px-4 py-2.5 text-xs font-semibold ${
                    pilotStatus.type === 'success'
                      ? 'bg-teal-50 text-teal-800 border border-teal-200'
                      : 'bg-red-50 text-red-700 border border-red-200'
                  }`}
                >
                  {pilotStatus.message}
                </div>
              )}

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={pilotSubmitting}
                  className="inline-flex items-center justify-center rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-navy-800 disabled:opacity-60"
                >
                  {pilotSubmitting ? 'Submitting...' : 'Sign Up for Campus Pilot'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
