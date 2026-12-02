import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Filter, PlusCircle, RotateCcw, Search } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { CAMPUSES, CATEGORIES, CONDITIONS } from '../lib/constants';
import { useAuth } from '../context/AuthContext';
import { ListingCard } from '../components/ListingCard';

export function BrowsePage() {
  const { selectedCampus, setSelectedCampus } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [condition, setCondition] = useState(searchParams.get('condition') || 'all');
  const [status, setStatus] = useState(searchParams.get('status') || 'all');
  const [freeOnly, setFreeOnly] = useState(searchParams.get('freeOnly') === 'true');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (category !== 'all') params.set('category', category);
    if (condition !== 'all') params.set('condition', condition);
    if (status !== 'all') params.set('status', status);
    if (selectedCampus && selectedCampus !== 'all') params.set('campusId', selectedCampus);
    if (freeOnly) params.set('freeOnly', 'true');
    if (maxPrice) params.set('maxPrice', maxPrice);
    if (sort) params.set('sort', sort);

    apiRequest(`/api/listings?${params.toString()}`)
      .then((res) => {
        if (!active) return;
        setListings(res.listings || []);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [q, category, condition, status, selectedCampus, freeOnly, maxPrice, sort]);

  const handleReset = () => {
    setQ('');
    setCategory('all');
    setCondition('all');
    setStatus('all');
    setSelectedCampus('all');
    setFreeOnly(false);
    setMaxPrice('');
    setSort('newest');
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {toast && (
        <div className="fixed bottom-20 right-4 z-50 rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-semibold text-white shadow-lg sm:bottom-6">
          {toast}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 sm:text-3xl">
            Browse Campus Essentials
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Search textbooks, calculators, lab kits, cycles, and hostel items from fellow students.
          </p>
        </div>
        <Link
          to="/sell"
          className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-teal-500"
        >
          <PlusCircle className="h-4 w-4" />
          Sell / Give Away Item
        </Link>
      </div>

      {/* Filters Card */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Keyword: Casio, Grewal, lab coat, library..."
              className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3 text-sm focus:border-teal-500 focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Category filter"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium focus:border-teal-500 focus:outline-none"
            >
              <option value="all">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Condition filter"
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium focus:border-teal-500 focus:outline-none"
            >
              <option value="all">Any Condition</option>
              {CONDITIONS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Campus filter"
              value={selectedCampus}
              onChange={(e) => setSelectedCampus(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium focus:border-teal-500 focus:outline-none"
            >
              <option value="all">All Gurugram Campuses</option>
              {CAMPUSES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.shortName}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600">
              <Filter className="h-3.5 w-3.5 text-teal-600" />
              Status:
            </div>
            <select
              aria-label="Status filter"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
            >
              <option value="all">All Statuses</option>
              <option value="available">Available Only</option>
              <option value="reserved">Reserved</option>
              <option value="sold">Sold</option>
              <option value="given_away">Given Away</option>
            </select>

            <input
              type="number"
              min="0"
              placeholder="Max ₹"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-24 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold focus:border-teal-500 focus:outline-none"
            />

            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1.5 text-xs font-bold text-teal-800">
              <input
                type="checkbox"
                checked={freeOnly}
                onChange={(e) => setFreeOnly(e.target.checked)}
                className="rounded text-teal-600 focus:ring-teal-500"
              />
              Free Giveaways Only
            </label>
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Sort listings"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
            >
              <option value="newest">Sort: Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="mt-5 flex items-center justify-between text-xs font-semibold text-slate-500">
        <span>{loading ? 'Loading listings...' : `${listings.length} listing(s) found`}</span>
        <span>Demo listings are labelled clearly</span>
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : listings.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-lg font-bold text-navy-900">No matching listings found</p>
          <p className="mt-1 text-sm text-slate-600">
            Try clearing a filter, switching campus to All Gurugram Campuses, or listing the item yourself.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-4 rounded-xl bg-navy-900 px-4 py-2 text-sm font-bold text-white"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
    </div>
  );
}
