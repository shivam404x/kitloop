import { Link } from 'react-router-dom';
import { Bookmark, MapPin, Tag, UserCheck } from 'lucide-react';
import { resolveAssetUrl } from '../lib/api';
import {
  STATUS_META,
  formatPrice,
  getCampusName,
  getCategoryLabel,
  getConditionLabel,
} from '../lib/constants';
import { useAuth } from '../context/AuthContext';

export function ListingCard({ listing, onSavedChange }) {
  const { user, toggleSaveListing } = useAuth();
  const isSaved = Boolean(user?.savedListingIds?.includes(listing.id));
  const statusInfo = STATUS_META[listing.status] || STATUS_META.available;
  const imgUrl = resolveAssetUrl(listing.imageUrls?.[0]);

  const handleSave = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      if (onSavedChange) onSavedChange('Sign in to save listings.');
      return;
    }
    try {
      const nextSaved = await toggleSaveListing(listing.id);
      if (onSavedChange) {
        onSavedChange(nextSaved ? 'Saved to your shortlist.' : 'Removed from saved listings.');
      }
    } catch (err) {
      if (onSavedChange) onSavedChange(err.message);
    }
  };

  return (
    <Link
      to={`/listings/${listing.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        <img
          src={imgUrl}
          alt={listing.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {listing.isDemo ? (
            <span className="rounded-full bg-navy-900/90 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300 backdrop-blur-sm">
              Demo Listing
            </span>
          ) : (
            <span className="rounded-full bg-teal-600/95 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
              Live Student Listing
            </span>
          )}
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusInfo.badgeClass}`}
          >
            {statusInfo.label}
          </span>
        </div>

        <button
          type="button"
          onClick={handleSave}
          aria-label={isSaved ? 'Remove from saved listings' : 'Save listing'}
          className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-sm transition ${
            isSaved
              ? 'border-amber-400 bg-amber-400 text-navy-900'
              : 'border-white/70 bg-white/90 text-slate-600 hover:text-navy-900'
          }`}
        >
          <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>

        <div className="absolute bottom-3 left-3">
          <span
            className={`inline-flex items-center rounded-lg px-2.5 py-1 text-sm font-extrabold tabular-nums shadow-sm ${
              listing.isFree || listing.price === 0
                ? 'bg-teal-600 text-white'
                : 'bg-white/95 text-navy-900'
            }`}
          >
            {formatPrice(listing)}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs font-medium text-slate-500">
          <span className="inline-flex items-center gap-1 text-teal-700">
            <Tag className="h-3.5 w-3.5" />
            {getCategoryLabel(listing.category)}
          </span>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
            {getConditionLabel(listing.condition)}
          </span>
        </div>

        <h3 className="line-clamp-2 text-base font-bold text-navy-900 group-hover:text-teal-700">
          {listing.title}
        </h3>

        {listing.conditionNotes && (
          <p className="mt-1 line-clamp-1 text-xs text-slate-500">{listing.conditionNotes}</p>
        )}

        <div className="mt-auto space-y-1.5 pt-3 text-xs text-slate-600">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-teal-600" />
            <span className="truncate">
              {getCampusName(listing.campusId)} · {listing.handoverPoint}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <UserCheck className="h-3.5 w-3.5 shrink-0 text-navy-500" />
            <span className="truncate">
              Listed by <strong className="font-semibold text-navy-900">{listing.seller?.displayName || 'Student'}</strong>
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
