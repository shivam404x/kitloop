import { useEffect, useState } from 'react';
import { CheckCircle2, Flag, Mail, MessageSquare } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { CAMPUSES } from '../lib/constants';
import { useAuth } from '../context/AuthContext';

export function ContactReportPage() {
  const { user, token } = useAuth();
  const [listings, setListings] = useState([]);

  // Report state
  const [reportForm, setReportForm] = useState({
    listingId: 'general',
    reason: 'Suspicious or prohibited listing',
    details: '',
    reporterEmail: user?.email || '',
  });
  const [reportStatus, setReportStatus] = useState({ type: '', text: '' });
  const [submittingReport, setSubmittingReport] = useState(false);

  // Pilot feedback / contact state
  const [contactForm, setContactForm] = useState({
    name: user?.displayName || '',
    email: user?.email || '',
    campusId: user?.campusId || 'ncu-gurugram',
    note: '',
  });
  const [contactStatus, setContactStatus] = useState({ type: '', text: '' });
  const [submittingContact, setSubmittingContact] = useState(false);

  useEffect(() => {
    apiRequest('/api/listings')
      .then((res) => setListings(res.listings || []))
      .catch(() => {});
  }, []);

  const handleReport = async (e) => {
    e.preventDefault();
    setSubmittingReport(true);
    setReportStatus({ type: '', text: '' });
    try {
      await apiRequest('/api/reports', {
        method: 'POST',
        token,
        body: reportForm,
      });
      setReportStatus({
        type: 'success',
        text: 'Report logged for manual pilot moderation review. Thank you!',
      });
      setReportForm((prev) => ({ ...prev, details: '' }));
    } catch (err) {
      setReportStatus({ type: 'error', text: err.message });
    } finally {
      setSubmittingReport(false);
    }
  };

  const handleContact = async (e) => {
    e.preventDefault();
    setSubmittingContact(true);
    setContactStatus({ type: '', text: '' });
    try {
      await apiRequest('/api/pilot-signups', {
        method: 'POST',
        body: { ...contactForm, roleInterest: 'both' },
      });
      setContactStatus({
        type: 'success',
        text: 'Feedback received! We review every student suggestion during the Gurugram pilot.',
      });
      setContactForm((prev) => ({ ...prev, note: '' }));
    } catch (err) {
      setContactStatus({ type: 'error', text: err.message });
    } finally {
      setSubmittingContact(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900 sm:text-3xl">
          Contact &amp; Report Moderation
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Flag suspicious listings, report handover issues, or suggest a campus feature or club
          partnership.
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        {/* Flag / Report Form */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-red-600">
            <Flag className="h-5 w-5" />
            <h2 className="text-lg font-extrabold text-navy-900">Report a Listing or Issue</h2>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Moderation is reviewed manually during the pilot to keep listings safe and relevant.
          </p>

          <form onSubmit={handleReport} className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-bold text-navy-900">Related Listing</label>
              <select
                value={reportForm.listingId}
                onChange={(e) => setReportForm({ ...reportForm, listingId: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="general">General Platform / Non-listing Issue</option>
                {listings.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title} ({l.seller?.displayName})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-navy-900">Reason *</label>
              <select
                value={reportForm.reason}
                onChange={(e) => setReportForm({ ...reportForm, reason: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option>Suspicious or prohibited listing</option>
                <option>Misleading item condition or price</option>
                <option>Stale listing (already sold)</option>
                <option>Spam / commercial reseller</option>
                <option>Unsafe handover request</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-navy-900">Details</label>
              <textarea
                rows={3}
                value={reportForm.details}
                onChange={(e) => setReportForm({ ...reportForm, details: e.target.value })}
                placeholder="Describe the issue clearly..."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            {!user && (
              <div>
                <label className="block text-xs font-bold text-navy-900">
                  Your Email (Optional, for follow-up)
                </label>
                <input
                  type="email"
                  value={reportForm.reporterEmail}
                  onChange={(e) => setReportForm({ ...reportForm, reporterEmail: e.target.value })}
                  placeholder="student@campus.edu"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            )}

            {reportStatus.text && (
              <div
                className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                  reportStatus.type === 'success'
                    ? 'border-teal-200 bg-teal-50 text-teal-800'
                    : 'border-red-200 bg-red-50 text-red-700'
                }`}
              >
                {reportStatus.text}
              </div>
            )}

            <button
              type="submit"
              disabled={submittingReport}
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-500 disabled:opacity-60"
            >
              <CheckCircle2 className="h-4 w-4" />
              {submittingReport ? 'Submitting...' : 'Submit Report'}
            </button>
          </form>
        </div>

        {/* Campus Contact & Feedback */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-teal-700">
            <MessageSquare className="h-5 w-5" />
            <h2 className="text-lg font-extrabold text-navy-900">
              Campus Feedback &amp; Pilot Enquiries
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Suggest improvements, request adding your college campus, or share pilot feedback.
          </p>

          <form onSubmit={handleContact} className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-bold text-navy-900">Name *</label>
              <input
                type="text"
                required
                value={contactForm.name}
                onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                placeholder="Your name"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-navy-900">Email *</label>
              <input
                type="email"
                required
                value={contactForm.email}
                onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                placeholder="student@campus.edu"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-navy-900">Campus</label>
              <select
                value={contactForm.campusId}
                onChange={(e) => setContactForm({ ...contactForm, campusId: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                {CAMPUSES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-navy-900">Message / Suggestion *</label>
              <textarea
                rows={3}
                required
                value={contactForm.note}
                onChange={(e) => setContactForm({ ...contactForm, note: e.target.value })}
                placeholder="Tell us what categories, features, or campus clubs we should add..."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            {contactStatus.text && (
              <div
                className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                  contactStatus.type === 'success'
                    ? 'border-teal-200 bg-teal-50 text-teal-800'
                    : 'border-red-200 bg-red-50 text-red-700'
                }`}
              >
                {contactStatus.text}
              </div>
            )}

            <button
              type="submit"
              disabled={submittingContact}
              className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-navy-800 disabled:opacity-60"
            >
              <Mail className="h-4 w-4 text-amber-400" />
              {submittingContact ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
