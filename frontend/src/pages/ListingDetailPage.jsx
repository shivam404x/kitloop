import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Flag,
  MapPin,
  MessageSquare,
  Send,
  ShieldAlert,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { apiRequest, resolveAssetUrl } from '../lib/api';
import {
  STATUS_META,
  formatPrice,
  getCampusName,
  getCategoryLabel,
  getConditionLabel,
} from '../lib/constants';
import { useAuth } from '../context/AuthContext';

export function ListingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token, demoLogin, toggleSaveListing } = useAuth();

  const [listing, setListing] = useState(null);
  const [requestCount, setRequestCount] = useState(0);
  const [sellerRequests, setSellerRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  // Interest request form
  const [reqMessage, setReqMessage] = useState('');
  const [preferredHandover, setPreferredHandover] = useState('');
  const [sendingReq, setSendingReq] = useState(false);

  // Report modal
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Misleading item condition or photo');
  const [reportDetails, setReportDetails] = useState('');
  const [submittingReport, setSubmittingReport] = useState(false);

  // Seller reply inputs keyed by requestId
  const [replyDrafts, setReplyDrafts] = useState({});

  const loadListing = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest(`/api/listings/${id}`, { token });
      setListing(data.listing);
      setRequestCount(data.requestCount || 0);
      setPreferredHandover(data.listing.handoverPoint || '');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id, token]);

  useEffect(() => {
    loadListing();
  }, [loadListing]);

  useEffect(() => {
    if (!user || !listing || user.id !== listing.sellerId) {
      setSellerRequests([]);
      return;
    }
    apiRequest('/api/requests', { token })
      .then((res) => {
        setSellerRequests((res.incoming || []).filter((r) => r.listingId === listing.id));
      })
      .catch(() => {});
  }, [user, listing, token]);

  const isOwner = Boolean(user && listing && user.id === listing.sellerId);
  const isModerator = Boolean(user && user.role === 'moderator');
  const isSaved = Boolean(user && listing && user.savedListingIds?.includes(listing.id));

  const handleSave = async () => {
    if (!user) {
      setFeedback({ type: 'error', text: 'Sign in first to save listings.' });
      return;
    }
    try {
      const saved = await toggleSaveListing(listing.id);
      setFeedback({
        type: 'success',
        text: saved ? 'Saved to your shortlist.' : 'Removed from saved listings.',
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleSendRequest = async (e) => {
    e.preventDefault();
    setSendingReq(true);
    setFeedback({ type: '', text: '' });
    try {
      await apiRequest('/api/requests', {
        method: 'POST',
        token,
        body: {
          listingId: listing.id,
          message: reqMessage,
          preferredHandover,
        },
      });
      setReqMessage('');
      setRequestCount((c) => c + 1);
      setFeedback({
        type: 'success',
        text: 'Interest request sent! Track the seller’s reply in your Dashboard.',
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSendingReq(false);
    }
  };

  const handleStatusChange = async (nextStatus) => {
    setFeedback({ type: '', text: '' });
    try {
      const res = await apiRequest(`/api/listings/${listing.id}`, {
        method: 'PATCH',
        token,
        body: { status: nextStatus },
      });
      setListing(res.listing);
      setFeedback({
        type: 'success',
        text: `Listing status updated to "${STATUS_META[nextStatus]?.label || nextStatus}".`,
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleRespondRequest = async (requestId, requestStatus, markListingReserved = false) => {
    try {
      const reply = replyDrafts[requestId] || '';
      const res = await apiRequest(`/api/requests/${requestId}`, {
        method: 'PATCH',
        token,
        body: {
          requestStatus,
          sellerReply:
            reply ||
            (requestStatus === 'accepted'
              ? `Accepted! Meet me at ${listing.handoverPoint}.`
              : 'Thanks for your interest, declining this request for now.'),
          markListingReserved,
        },
      });
      setSellerRequests((prev) =>
        prev.map((r) => (r.id === requestId ? { ...r, ...res.request } : r))
      );
      if (markListingReserved) {
        setListing((prev) => (prev ? { ...prev, status: 'reserved' } : prev));
      }
      setFeedback({ type: 'success', text: `Request marked as ${requestStatus}.` });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleDelete = async () => {
    try {
      await apiRequest(`/api/listings/${listing.id}`, {
        method: 'DELETE',
        token,
      });
      navigate('/browse');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    setSubmittingReport(true);
    try {
      await apiRequest('/api/reports', {
        method: 'POST',
        token,
        body: {
          listingId: listing.id,
          reason: reportReason,
          details: reportDetails,
        },
      });
      setReportOpen(false);
      setReportDetails('');
      setFeedback({
        type: 'success',
        text: 'Listing flagged for campus moderator review. Thank you for keeping KitLoop safe.',
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSubmittingReport(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-2xl font-extrabold text-navy-900">Listing Not Found</h1>
        <p className="mt-2 text-sm text-slate-600">{error || 'This item may have been removed.'}</p>
        <Link
          to="/browse"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Browse
        </Link>
      </div>
    );
  }

  const statusInfo = STATUS_META[listing.status] || STATUS_META.available;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Link
        to="/browse"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-navy-900"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Browse
      </Link>

      {feedback.text && (
        <div
          className={`mt-4 rounded-xl border px-4 py-3 text-sm font-semibold ${
            feedback.type === 'success'
              ? 'border-teal-200 bg-teal-50 text-teal-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="mt-5 grid gap-8 lg:grid-cols-12">
        {/* Left: Photos + Description */}
        <div className="space-y-6 lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="relative aspect-[4/3] bg-slate-100">
              <img
                src={resolveAssetUrl(listing.imageUrls?.[0])}
                alt={listing.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                {listing.isDemo ? (
                  <span className="rounded-full bg-navy-900/90 px-3 py-1 text-xs font-bold text-amber-300">
                    Demo Listing
                  </span>
                ) : (
                  <span className="rounded-full bg-teal-600 px-3 py-1 text-xs font-bold text-white">
                    Live Student Listing
                  </span>
                )}
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-bold ${statusInfo.badgeClass}`}
                >
                  {statusInfo.label}
                </span>
              </div>
            </div>

            {listing.imageUrls?.length > 1 && (
              <div className="flex gap-3 border-t border-slate-100 p-3">
                {listing.imageUrls.map((url, idx) => (
                  <img
                    key={idx}
                    src={resolveAssetUrl(url)}
                    alt={`${listing.title} ${idx + 1}`}
                    className="h-16 w-20 rounded-lg border border-slate-200 object-cover"
                  />
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-extrabold text-navy-900">Item Details &amp; Condition</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {listing.description}
            </p>

            <div className="mt-5 grid gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4 sm:grid-cols-2">
              <div>
                <div className="text-xs font-semibold text-slate-500">Category</div>
                <div className="text-sm font-bold text-navy-900">
                  {getCategoryLabel(listing.category)}
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500">Condition</div>
                <div className="text-sm font-bold text-navy-900">
                  {getConditionLabel(listing.condition)}
                </div>
              </div>
              {listing.conditionNotes && (
                <div className="sm:col-span-2">
                  <div className="text-xs font-semibold text-slate-500">Condition Notes</div>
                  <div className="text-sm text-slate-700">{listing.conditionNotes}</div>
                </div>
              )}
            </div>
          </div>

          {/* Public Handover Safety */}
          <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-slate-700">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <strong className="font-bold text-navy-900">Public Campus Handover Only:</strong>{' '}
              Meet at <strong>{listing.handoverPoint}</strong> ({getCampusName(listing.campusId, false)})
              during campus hours and inspect the item before paying. KitLoop MVP does not hold money or handle delivery.
            </div>
          </div>
        </div>

        {/* Right: Pricing, Seller & Actions */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                  {getCampusName(listing.campusId, false)}
                </span>
                <h1 className="mt-1 text-2xl font-extrabold text-navy-900">{listing.title}</h1>
              </div>
              <button
                type="button"
                onClick={handleSave}
                title={isSaved ? 'Remove from saved' : 'Save listing'}
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition ${
                  isSaved
                    ? 'border-amber-400 bg-amber-100 text-amber-700'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Bookmark className={`h-5 w-5 ${isSaved ? 'fill-current' : ''}`} />
              </button>
            </div>

            <div className="mt-4 flex items-baseline gap-3">
              <span
                className={`text-3xl font-extrabold tabular-nums ${
                  listing.isFree || listing.price === 0 ? 'text-teal-600' : 'text-navy-900'
                }`}
              >
                {formatPrice(listing)}
              </span>
              <span className="text-xs font-semibold text-slate-500">
                {requestCount} student request(s)
              </span>
            </div>

            <div className="mt-5 space-y-2.5 border-y border-slate-100 py-4 text-sm">
              <div className="flex items-center gap-2 text-slate-700">
                <MapPin className="h-4 w-4 text-teal-600" />
                <span>
                  Handover Point: <strong className="text-navy-900">{listing.handoverPoint}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <UserCheck className="h-4 w-4 text-navy-600" />
                <span>
                  Seller: <strong className="text-navy-900">{listing.seller?.displayName}</strong>
                  {listing.seller?.department ? ` · ${listing.seller.department}` : ''}
                  {listing.seller?.yearOfStudy ? ` (${listing.seller.yearOfStudy})` : ''}
                </span>
              </div>
            </div>

            {/* Owner Controls OR Buyer Interest Form */}
            {isOwner ? (
              <div className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                    Update Listing Status
                  </label>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {['available', 'reserved', 'sold', 'given_away'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => handleStatusChange(st)}
                        className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                          listing.status === st
                            ? 'border-navy-900 bg-navy-900 text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {STATUS_META[st].label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <h3 className="flex items-center gap-1.5 text-sm font-bold text-navy-900">
                    <MessageSquare className="h-4 w-4 text-teal-600" />
                    Incoming Interest Requests ({sellerRequests.length})
                  </h3>

                  {sellerRequests.length === 0 ? (
                    <p className="mt-2 text-xs text-slate-500">
                      No requests yet. When a fellow student sends interest, you can accept or decline here.
                    </p>
                  ) : (
                    <div className="mt-3 space-y-3">
                      {sellerRequests.map((reqItem) => (
                        <div
                          key={reqItem.id}
                          className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <strong className="text-navy-900">{reqItem.buyer?.displayName}</strong>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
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
                          <p className="mt-1 text-slate-700">{reqItem.message}</p>
                          {reqItem.preferredHandover && (
                            <p className="mt-1 text-[11px] text-slate-500">
                              Preferred: {reqItem.preferredHandover}
                            </p>
                          )}
                          {reqItem.requestStatus === 'pending' && (
                            <div className="mt-2 space-y-2">
                              <input
                                type="text"
                                placeholder="Reply with handover time..."
                                value={replyDrafts[reqItem.id] || ''}
                                onChange={(e) =>
                                  setReplyDrafts({ ...replyDrafts, [reqItem.id]: e.target.value })
                                }
                                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                              />
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleRespondRequest(reqItem.id, 'accepted', true)}
                                  className="flex-1 rounded-lg bg-teal-600 px-2.5 py-1.5 font-bold text-white hover:bg-teal-500"
                                >
                                  Accept &amp; Reserve
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRespondRequest(reqItem.id, 'declined', false)}
                                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-100"
                                >
                                  Decline
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleDelete}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-red-200 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove Listing
                </button>
              </div>
            ) : listing.status === 'sold' || listing.status === 'given_away' ? (
              <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-center text-sm text-slate-600">
                This item is marked as <strong>{statusInfo.label}</strong> and is no longer accepting new requests.
              </div>
            ) : user ? (
              <form onSubmit={handleSendRequest} className="mt-5 space-y-3">
                <h3 className="text-sm font-extrabold text-navy-900">
                  Send Interest Request to {listing.seller?.displayName}
                </h3>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">
                    Your Message *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={reqMessage}
                    onChange={(e) => setReqMessage(e.target.value)}
                    placeholder="Hi! Is this still available? I can inspect it between classes today."
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">
                    Preferred Public Handover Spot &amp; Time
                  </label>
                  <input
                    type="text"
                    value={preferredHandover}
                    onChange={(e) => setPreferredHandover(e.target.value)}
                    placeholder="e.g., Central Library Entrance at 3:30 PM"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={sendingReq}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-teal-500 disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {sendingReq ? 'Sending Request...' : 'Send Interest Request'}
                </button>
              </form>
            ) : (
              <div className="mt-5 rounded-xl border border-navy-100 bg-navy-50 p-4">
                <p className="text-sm font-bold text-navy-900">Sign in to contact the seller</p>
                <p className="mt-1 text-xs text-slate-600">
                  Use your student account or try the instant demo buyer login to send an interest request.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => demoLogin('buyer')}
                    className="rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-500"
                  >
                    1-Click Demo Buyer Sign-In
                  </button>
                  <Link
                    to="/login"
                    className="rounded-xl border border-navy-200 bg-white px-3.5 py-2 text-xs font-bold text-navy-900"
                  >
                    Sign In
                  </Link>
                </div>
              </div>
            )}

            {isModerator && !isOwner && (
              <button
                type="button"
                onClick={handleDelete}
                className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-red-200 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" /> Moderator: Remove Listing
              </button>
            )}

            {/* Report Button */}
            <div className="mt-4 flex justify-end border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => setReportOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-red-600"
              >
                <Flag className="h-3.5 w-3.5" />
                Report suspicious or prohibited listing
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Report Modal */}
      {reportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              <h3 className="text-lg font-extrabold text-navy-900">Report Listing</h3>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Flag suspicious, misleading, or prohibited campus content for manual moderator review.
            </p>
            <form onSubmit={handleReportSubmit} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-navy-900">Reason</label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option>Misleading item condition or photo</option>
                  <option>Prohibited or unsafe item</option>
                  <option>Spam or commercial reseller</option>
                  <option>Requests advance payment / off-campus meetup</option>
                  <option>Item already sold / stale listing</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-navy-900">Details</label>
                <textarea
                  rows={3}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="Share what looked wrong..."
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReportOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReport}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-500"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {submittingReport ? 'Submitting...' : 'Submit Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
