import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  CheckCircle2,
  Inbox,
  MapPin,
  Package,
  PlusCircle,
  Send,
  ShieldAlert,
  User,
} from 'lucide-react';
import { apiRequest, resolveAssetUrl } from '../lib/api';
import {
  CAMPUSES,
  STATUS_META,
  formatPrice,
  getCampusName,
} from '../lib/constants';
import { useAuth } from '../context/AuthContext';
import { ListingCard } from '../components/ListingCard';

export function DashboardPage() {
  const { user, token, setUser, demoLogin } = useAuth();
  const [tab, setTab] = useState('listings');
  const [myListings, setMyListings] = useState([]);
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [savedListings, setSavedListings] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [replyDrafts, setReplyDrafts] = useState({});
  const [campusSaving, setCampusSaving] = useState(false);

  const loadAll = useCallback(async () => {
    if (!user || !token) return;
    setLoading(true);
    try {
      const [listingsRes, reqsRes, savedRes, reportsRes] = await Promise.all([
        apiRequest(`/api/listings?sellerId=${user.id}`, { token }),
        apiRequest('/api/requests', { token }),
        apiRequest('/api/listings/saved/me', { token }),
        apiRequest('/api/reports', { token }),
      ]);
      setMyListings(listingsRes.listings || []);
      setIncoming(reqsRes.incoming || []);
      setOutgoing(reqsRes.outgoing || []);
      setSavedListings(savedRes.listings || []);
      setReports(reportsRes.reports || []);
    } catch (err) {
      setFeedback(err.message);
    } finally {
      setLoading(false);
    }
  }, [user, token]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleListingStatus = async (listingId, status) => {
    try {
      const res = await apiRequest(`/api/listings/${listingId}`, {
        method: 'PATCH',
        token,
        body: { status },
      });
      setMyListings((prev) => prev.map((l) => (l.id === listingId ? res.listing : l)));
      setFeedback(`Updated status to ${STATUS_META[status]?.label || status}.`);
    } catch (err) {
      setFeedback(err.message);
    }
  };

  const handleRequestAction = async (requestId, requestStatus, markListingReserved = false) => {
    try {
      const res = await apiRequest(`/api/requests/${requestId}`, {
        method: 'PATCH',
        token,
        body: {
          requestStatus,
          sellerReply:
            replyDrafts[requestId] ||
            (requestStatus === 'accepted'
              ? 'Accepted! Let us meet at the agreed campus handover spot.'
              : 'Declined for now.'),
          markListingReserved,
        },
      });
      setIncoming((prev) => prev.map((r) => (r.id === requestId ? res.request : r)));
      if (markListingReserved) {
        loadAll();
      }
      setFeedback(`Request ${requestStatus}.`);
    } catch (err) {
      setFeedback(err.message);
    }
  };

  const handleReportReview = async (reportId, reviewStatus) => {
    try {
      const res = await apiRequest(`/api/reports/${reportId}`, {
        method: 'PATCH',
        token,
        body: {
          reviewStatus,
          moderatorNote: `Updated to ${reviewStatus} by ${user.displayName}.`,
        },
      });
      setReports((prev) => prev.map((r) => (r.id === reportId ? res.report : r)));
      setFeedback(`Report marked ${reviewStatus}.`);
    } catch (err) {
      setFeedback(err.message);
    }
  };

  const handleCampusChange = async (nextCampusId) => {
    setCampusSaving(true);
    try {
      const res = await apiRequest('/api/auth/me', {
        method: 'PATCH',
        token,
        body: { campusId: nextCampusId },
      });
      setUser(res.user);
      setFeedback(`Campus updated to ${getCampusName(nextCampusId, false)}.`);
    } catch (err) {
      setFeedback(err.message);
    } finally {
      setCampusSaving(false);
    }
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 text-center sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-extrabold text-navy-900">Student Hub &amp; Dashboard</h1>
          <p className="mt-2 text-sm text-slate-600">
            Sign in to view your listings, respond to buyer interest requests, or check saved items.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => demoLogin('seller')}
              className="rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-bold text-white"
            >
              Demo Seller (Aarav)
            </button>
            <button
              type="button"
              onClick={() => demoLogin('buyer')}
              className="rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-bold text-white"
            >
              Demo Buyer (Priya)
            </button>
            <Link
              to="/login"
              className="rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-navy-900"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Profile Card */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:flex-row md:items-center">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-navy-900 text-amber-400">
            <User className="h-6 w-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-extrabold text-navy-900">{user.displayName}</h1>
              <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-bold uppercase text-teal-700">
                {user.role}
              </span>
            </div>
            <p className="text-xs text-slate-600">
              {user.email}
              {user.department ? ` · ${user.department}` : ''}
              {user.yearOfStudy ? ` · ${user.yearOfStudy}` : ''}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
              <MapPin className="h-3.5 w-3.5 text-teal-600" />
              <select
                aria-label="My participating campus"
                value={user.campusId}
                disabled={campusSaving}
                onChange={(e) => handleCampusChange(e.target.value)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-semibold text-navy-900"
              >
                {CAMPUSES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <Link
          to="/sell"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-500"
        >
          <PlusCircle className="h-4 w-4" />
          Post New Listing
        </Link>
      </div>

      {feedback && (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-xs font-bold text-teal-800">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback('')}>
            ✕
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'listings', label: `My Listings (${myListings.length})`, icon: Package },
          { id: 'incoming', label: `Incoming Requests (${incoming.length})`, icon: Inbox },
          { id: 'outgoing', label: `Sent Requests (${outgoing.length})`, icon: Send },
          { id: 'saved', label: `Saved (${savedListings.length})`, icon: Bookmark },
          {
            id: 'reports',
            label:
              user.role === 'moderator'
                ? `Moderation Queue (${reports.length})`
                : `My Reports (${reports.length})`,
            icon: ShieldAlert,
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-bold ${
                tab === item.id
                  ? 'border-navy-900 bg-navy-900 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {loading ? (
          <div className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        ) : tab === 'listings' ? (
          myListings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <p className="text-base font-bold text-navy-900">You have not posted any items yet.</p>
              <Link
                to="/sell"
                className="mt-3 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2 text-xs font-bold text-white"
              >
                Create Your First Listing
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {myListings.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={resolveAssetUrl(item.imageUrls?.[0])}
                      alt={item.title}
                      className="h-16 w-20 rounded-xl border border-slate-200 object-cover"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/listings/${item.id}`}
                          className="text-sm font-extrabold text-navy-900 hover:text-teal-700"
                        >
                          {item.title}
                        </Link>
                        {item.isDemo && (
                          <span className="rounded-full bg-navy-900 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                            Demo
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600">
                        <strong className="tabular-nums text-navy-900">{formatPrice(item)}</strong> ·{' '}
                        {item.handoverPoint}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {['available', 'reserved', 'sold', 'given_away'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => handleListingStatus(item.id, st)}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                          item.status === st
                            ? 'border-navy-900 bg-navy-900 text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {STATUS_META[st].label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : tab === 'incoming' ? (
          incoming.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
              No incoming interest requests yet.
            </div>
          ) : (
            <div className="space-y-4">
              {incoming.map((reqItem) => (
                <div
                  key={reqItem.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <Link
                        to={`/listings/${reqItem.listingId}`}
                        className="text-sm font-extrabold text-navy-900 hover:text-teal-700"
                      >
                        {reqItem.listing?.title || 'Listing'}
                      </Link>
                      <p className="text-xs text-slate-500">
                        From <strong>{reqItem.buyer?.displayName}</strong> · Preferred:{' '}
                        {reqItem.preferredHandover || 'Any campus spot'}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${
                        reqItem.requestStatus === 'accepted'
                          ? 'bg-teal-100 text-teal-800'
                          : reqItem.requestStatus === 'declined'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {reqItem.requestStatus}
                    </span>
                  </div>

                  <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                    &ldquo;{reqItem.message}&rdquo;
                  </p>

                  {reqItem.sellerReply && (
                    <p className="mt-2 text-xs font-semibold text-teal-800">
                      Your reply: {reqItem.sellerReply}
                    </p>
                  )}

                  {reqItem.requestStatus === 'pending' && (
                    <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        placeholder="Optional reply (e.g., Meet at Library Entrance at 3 PM)"
                        value={replyDrafts[reqItem.id] || ''}
                        onChange={(e) =>
                          setReplyDrafts({ ...replyDrafts, [reqItem.id]: e.target.value })
                        }
                        className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleRequestAction(reqItem.id, 'accepted', true)}
                        className="inline-flex items-center justify-center gap-1 rounded-xl bg-teal-600 px-4 py-2 text-xs font-bold text-white hover:bg-teal-500"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Accept &amp; Reserve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRequestAction(reqItem.id, 'declined', false)}
                        className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700"
                      >
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )
        ) : tab === 'outgoing' ? (
          outgoing.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
              You have not sent any interest requests yet.{' '}
              <Link to="/browse" className="font-bold text-teal-700 underline">
                Browse listings
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {outgoing.map((reqItem) => (
                <div
                  key={reqItem.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      to={`/listings/${reqItem.listingId}`}
                      className="text-sm font-extrabold text-navy-900 hover:text-teal-700"
                    >
                      {reqItem.listing?.title || 'Listing'}
                    </Link>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${
                        reqItem.requestStatus === 'accepted'
                          ? 'bg-teal-100 text-teal-800'
                          : reqItem.requestStatus === 'declined'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {reqItem.requestStatus}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Seller: <strong>{reqItem.seller?.displayName}</strong> · Handover:{' '}
                    {reqItem.preferredHandover}
                  </p>
                  <p className="mt-2 text-sm text-slate-700">Your note: {reqItem.message}</p>
                  {reqItem.sellerReply && (
                    <div className="mt-2 rounded-xl border border-teal-200 bg-teal-50 p-3 text-xs font-semibold text-teal-900">
                      Seller reply: {reqItem.sellerReply}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )
        ) : tab === 'saved' ? (
          savedListings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
              No saved listings yet. Tap the bookmark icon on any listing card to save it here.
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {savedListings.map((item) => (
                <ListingCard
                  key={item.id}
                  listing={item}
                  onSavedChange={() => loadAll()}
                />
              ))}
            </div>
          )
        ) : reports.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
            No flagged listings or reports to review.
          </div>
        ) : (
          <div className="space-y-3">
            {reports.map((rep) => (
              <div
                key={rep.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold uppercase text-navy-900">
                      {rep.reviewStatus}
                    </span>
                    <span className="text-sm font-extrabold text-navy-900">{rep.reason}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Listing: {rep.listing?.title || rep.listingId} · {rep.details || 'No extra notes'}
                  </p>
                  {rep.moderatorNote && (
                    <p className="mt-1 text-xs font-semibold text-teal-700">
                      Mod note: {rep.moderatorNote}
                    </p>
                  )}
                </div>
                {user.role === 'moderator' && (
                  <div className="flex gap-1.5">
                    {['open', 'reviewed', 'resolved'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => handleReportReview(rep.id, st)}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-bold capitalize ${
                          rep.reviewStatus === st
                            ? 'border-navy-900 bg-navy-900 text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-700'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
