import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Compass,
  HelpCircle,
  Home,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquareWarning,
  PlusCircle,
  Search,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { KitLoopLogo } from './KitLoopLogo';
import { CAMPUSES } from '../lib/constants';
import { useAuth } from '../context/AuthContext';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/browse', label: 'Browse' },
  { to: '/sell', label: 'Sell an Item' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/safety', label: 'Safety' },
  { to: '/contact', label: 'Contact / Report' },
];

export function Layout({ children }) {
  const { user, logout, selectedCampus, setSelectedCampus } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      {/* Top Pilot Strip */}
      <div className="bg-navy-900 px-4 py-1.5 text-center text-xs font-medium text-slate-200">
        <span className="inline-flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-teal-600/25 px-2 py-0.5 text-[11px] font-semibold text-teal-200">
            Gurugram Campus Pilot
          </span>
          <span>Buy less. Reuse more. Save on campus. Public on-campus handovers only.</span>
        </span>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link to="/" className="shrink-0">
            <KitLoopLogo size={36} />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-teal-50 text-teal-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Campus Selector + Auth Controls */}
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 sm:flex">
              <MapPin className="h-3.5 w-3.5 text-teal-600" />
              <select
                aria-label="Filter by campus"
                value={selectedCampus}
                onChange={(e) => setSelectedCampus(e.target.value)}
                className="bg-transparent text-xs font-semibold text-navy-900 focus:outline-none"
              >
                <option value="all">All Gurugram Campuses</option>
                {CAMPUSES.map((campus) => (
                  <option key={campus.id} value={campus.id}>
                    {campus.shortName}
                  </option>
                ))}
              </select>
            </div>

            {user ? (
              <div className="hidden items-center gap-2 sm:flex">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-navy-200 bg-navy-50 px-3 py-1.5 text-sm font-semibold text-navy-900 transition hover:bg-navy-100"
                >
                  <LayoutDashboard className="h-4 w-4 text-teal-600" />
                  <span className="max-w-[110px] truncate">{user.displayName}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Sign out"
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 hover:text-navy-900"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Link
                  to="/login"
                  className="rounded-lg px-3 py-1.5 text-sm font-semibold text-navy-900 hover:bg-slate-100"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-navy-900 px-3.5 py-1.5 text-sm font-semibold text-white transition hover:bg-navy-800"
                >
                  Join Pilot
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-navy-900 lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
            <div className="mb-3 flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
              <MapPin className="h-4 w-4 text-teal-600" />
              <select
                aria-label="Mobile campus selector"
                value={selectedCampus}
                onChange={(e) => setSelectedCampus(e.target.value)}
                className="w-full bg-transparent text-sm font-semibold text-navy-900 focus:outline-none"
              >
                <option value="all">All Gurugram Campuses</option>
                {CAMPUSES.map((campus) => (
                  <option key={campus.id} value={campus.id}>
                    {campus.shortName}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2 text-sm font-semibold ${
                      isActive ? 'bg-teal-50 text-teal-700' : 'bg-slate-50 text-slate-700'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>

            <div className="mt-3 flex gap-2 border-t border-slate-100 pt-3">
              {user ? (
                <>
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 rounded-lg bg-navy-900 px-3 py-2 text-center text-sm font-semibold text-white"
                  >
                    Dashboard ({user.displayName})
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-center text-sm font-semibold text-navy-900"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 rounded-lg bg-teal-600 px-3 py-2 text-center text-sm font-semibold text-white"
                  >
                    Join Pilot
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-20 sm:pb-10">{children}</main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-navy-950 text-slate-300">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          <div>
            <KitLoopLogo size={34} light />
            <p className="mt-3 text-xs leading-relaxed text-slate-400">
              Buy less. Reuse more. Save on campus. A student-first campus marketplace MVP for
              textbooks, calculators, lab kits, drawing tools, and hostel essentials.
            </p>
            <p className="mt-2 text-[11px] font-medium text-amber-300">
              Pilot MVP · Gurugram Campus Launch · @kitloop.campus
            </p>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white">Marketplace</h4>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link to="/browse" className="hover:text-teal-300">
                  Browse All Listings
                </Link>
              </li>
              <li>
                <Link to="/browse?freeOnly=true" className="hover:text-teal-300">
                  Free Student Giveaways
                </Link>
              </li>
              <li>
                <Link to="/sell" className="hover:text-teal-300">
                  List an Item
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-teal-300">
                  Requests &amp; Saved Items
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white">Pilot Guidance</h4>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link to="/how-it-works" className="inline-flex items-center gap-1.5 hover:text-teal-300">
                  <HelpCircle className="h-3.5 w-3.5" /> How KitLoop Works
                </Link>
              </li>
              <li>
                <Link to="/safety" className="inline-flex items-center gap-1.5 hover:text-teal-300">
                  <ShieldCheck className="h-3.5 w-3.5" /> Campus Handover Safety
                </Link>
              </li>
              <li>
                <Link to="/contact" className="inline-flex items-center gap-1.5 hover:text-teal-300">
                  <MessageSquareWarning className="h-3.5 w-3.5" /> Contact &amp; Report Listing
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white">Honest MVP Scope</h4>
            <p className="mt-3 text-xs leading-relaxed text-slate-400">
              KitLoop connects students on the same campus to discover items and arrange public
              in-person handovers. The platform does not process payments, escrow, or shipping.
              Demo listings are clearly marked as <strong className="text-amber-300">Demo Listing</strong>.
            </p>
          </div>
        </div>
        <div className="border-t border-navy-800 px-4 py-4 text-center text-xs text-slate-400">
          KITLOOP · Campus Circular Economy MVP · Built with React, Vite, Tailwind CSS &amp; Node.js
        </div>
      </footer>

      {/* Mobile-First Bottom Navigation */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-4 border-t border-slate-200 bg-white/95 py-1.5 backdrop-blur-md sm:hidden"
      >
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 text-[11px] font-semibold ${
              isActive ? 'text-teal-700' : 'text-slate-500'
            }`
          }
        >
          <Home className="h-5 w-5" />
          Home
        </NavLink>
        <NavLink
          to="/browse"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 text-[11px] font-semibold ${
              isActive ? 'text-teal-700' : 'text-slate-500'
            }`
          }
        >
          <Search className="h-5 w-5" />
          Browse
        </NavLink>
        <NavLink
          to="/sell"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 text-[11px] font-semibold ${
              isActive ? 'text-teal-700' : 'text-slate-500'
            }`
          }
        >
          <PlusCircle className="h-5 w-5 text-teal-600" />
          Sell
        </NavLink>
        <NavLink
          to={user ? '/dashboard' : '/login'}
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 text-[11px] font-semibold ${
              isActive ? 'text-teal-700' : 'text-slate-500'
            }`
          }
        >
          {user ? <Compass className="h-5 w-5" /> : <User className="h-5 w-5" />}
          {user ? 'Hub' : 'Sign In'}
        </NavLink>
      </nav>
    </div>
  );
}
