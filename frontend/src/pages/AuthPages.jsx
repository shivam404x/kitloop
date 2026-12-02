import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Sparkles } from 'lucide-react';
import { CAMPUSES } from '../lib/constants';
import { useAuth } from '../context/AuthContext';
import { KitLoopLogo } from '../components/KitLoopLogo';

export function LoginPage() {
  const { login, demoLogin } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async (account) => {
    setLoading(true);
    setError('');
    try {
      await demoLogin(account);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex justify-center">
          <KitLoopLogo size={42} />
        </div>
        <h1 className="mt-4 text-center text-2xl font-extrabold text-navy-900">
          Sign in to KitLoop
        </h1>
        <p className="mt-1 text-center text-xs text-slate-600">
          Access your campus listings, saved items, and interest requests.
        </p>

        {/* 1-Click Demo Login for 3-minute live demo */}
        <div className="mt-5 rounded-xl border border-teal-200 bg-teal-50/70 p-4">
          <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-teal-800">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            Instant 3-Minute Demo Accounts
          </div>
          <p className="mt-1 text-[11px] text-slate-600">
            Test the full seller → buyer → moderator flow with one click:
          </p>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => handleDemo('seller')}
              className="rounded-lg bg-navy-900 px-2.5 py-2 text-xs font-bold text-white hover:bg-navy-800"
            >
              Demo Seller
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleDemo('buyer')}
              className="rounded-lg bg-teal-600 px-2.5 py-2 text-xs font-bold text-white hover:bg-teal-500"
            >
              Demo Buyer
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleDemo('moderator')}
              className="rounded-lg border border-navy-200 bg-white px-2.5 py-2 text-xs font-bold text-navy-900 hover:bg-slate-50"
            >
              Moderator
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-navy-900">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@campus.edu"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-navy-900">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-navy-900 py-2.5 text-sm font-bold text-white transition hover:bg-navy-800 disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-600">
          New to your campus pilot?{' '}
          <Link to="/register" className="font-bold text-teal-700 hover:underline">
            Create student account
          </Link>
        </p>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    displayName: '',
    email: '',
    password: '',
    campusId: 'ncu-gurugram',
    department: '',
    yearOfStudy: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-extrabold text-navy-900">Join the KitLoop Campus Pilot</h1>
        <p className="mt-1 text-xs text-slate-600">
          We collect only minimum student details needed to show campus context on listings.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-navy-900">Display Name *</label>
            <input
              type="text"
              required
              value={form.displayName}
              onChange={(e) => setForm({ ...form, displayName: e.target.value })}
              placeholder="e.g., Kabir Mehta"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-navy-900">Email *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="kabir@campus.edu"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-navy-900">Participating Campus *</label>
            <select
              value={form.campusId}
              onChange={(e) => setForm({ ...form, campusId: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
            >
              {CAMPUSES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-navy-900">Department (Optional)</label>
              <input
                type="text"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                placeholder="e.g., B.Tech CSE"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-navy-900">Year (Optional)</label>
              <input
                type="text"
                value={form.yearOfStudy}
                onChange={(e) => setForm({ ...form, yearOfStudy: e.target.value })}
                placeholder="e.g., 2nd Year"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-navy-900">Password *</label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="At least 6 characters"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
            />
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-[11px] text-slate-600">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
            <span>
              Campus verification is manual/email-based during the pilot. Never share sensitive
              personal details on public listings.
            </span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-teal-600 py-2.5 text-sm font-bold text-white transition hover:bg-teal-500 disabled:opacity-60"
          >
            {loading ? 'Creating account...' : 'Create Student Account'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-600">
          Already registered?{' '}
          <Link to="/login" className="font-bold text-navy-900 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
