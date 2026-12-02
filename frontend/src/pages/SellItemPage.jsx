import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Camera, CheckCircle2, Info, Sparkles, Upload } from 'lucide-react';
import { apiRequest, resolveAssetUrl, uploadImages } from '../lib/api';
import { CAMPUSES, CATEGORIES, CONDITIONS } from '../lib/constants';
import { useAuth } from '../context/AuthContext';

const SAMPLE_PRESETS = [
  { label: 'Textbook', url: '/demo-images/textbook-math.svg' },
  { label: 'Calculator', url: '/demo-images/calculator-casio.svg' },
  { label: 'Lab Kit', url: '/demo-images/lab-kit.svg' },
  { label: 'Drawing Kit', url: '/demo-images/drawing-kit.svg' },
];

export function SellItemPage() {
  const { user, token, demoLogin } = useAuth();
  const navigate = useNavigate();

  const initialCampus = user?.campusId || 'ncu-gurugram';
  const defaultSpot =
    CAMPUSES.find((c) => c.id === initialCampus)?.handoverSpots?.[0] || 'Central Library Entrance';

  const [form, setForm] = useState({
    title: '',
    category: 'textbooks',
    condition: 'good',
    conditionNotes: '',
    price: '',
    isFree: false,
    description: '',
    campusId: initialCampus,
    handoverPoint: defaultSpot,
    imageUrls: [],
  });

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const campusSpots =
    CAMPUSES.find((c) => c.id === form.campusId)?.handoverSpots || [
      'Central Library Entrance',
      'Main Cafeteria Courtyard',
    ];

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    setError('');
    try {
      const urls = await uploadImages(files.slice(0, 3), token);
      setForm((prev) => ({
        ...prev,
        imageUrls: [...prev.imageUrls, ...urls].slice(0, 3),
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const payload = {
        ...form,
        price: form.isFree ? 0 : Number(form.price || 0),
      };
      const res = await apiRequest('/api/listings', {
        method: 'POST',
        token,
        body: payload,
      });
      navigate(`/listings/${res.listing.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
            <Sparkles className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-navy-900">
            Sign in to Post a Campus Listing
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Only signed-in students can post items so buyers know who is listing and sellers can
            manage their requests.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => demoLogin('seller')}
              className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-500"
            >
              1-Click Demo Seller Sign-In (Aarav)
            </button>
            <Link
              to="/login"
              className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-navy-900"
            >
              Sign In / Register
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
          Pass It On · Campus Reuse
        </span>
        <h1 className="mt-1 text-2xl font-extrabold text-navy-900 sm:text-3xl">
          List a Student Essential
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Add clear photos, required item condition, and a public campus handover point.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
            {error}
          </div>
        )}

        <div>
          <label className="block text-sm font-bold text-navy-900">Item Title *</label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g., Casio fx-991CW Scientific Calculator or B.S. Grewal Maths"
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-bold text-navy-900">Category *</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-navy-900">Campus *</label>
            <select
              value={form.campusId}
              onChange={(e) => {
                const nextCampus = e.target.value;
                const firstSpot =
                  CAMPUSES.find((c) => c.id === nextCampus)?.handoverSpots?.[0] ||
                  form.handoverPoint;
                setForm({ ...form, campusId: nextCampus, handoverPoint: firstSpot });
              }}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
            >
              {CAMPUSES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Required Condition (Insight-to-change from PDF Page 9) */}
        <div>
          <label className="block text-sm font-bold text-navy-900">
            Item Condition (Required) *
          </label>
          <p className="mt-0.5 text-xs text-slate-500">
            Buyers check condition before contacting a seller — choose the most honest fit.
          </p>
          <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
            {CONDITIONS.map((cond) => (
              <label
                key={cond.id}
                className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition ${
                  form.condition === cond.id
                    ? 'border-teal-600 bg-teal-50/70'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="condition"
                  value={cond.id}
                  checked={form.condition === cond.id}
                  onChange={(e) => setForm({ ...form, condition: e.target.value })}
                  className="mt-1 text-teal-600 focus:ring-teal-500"
                />
                <div>
                  <div className="text-sm font-bold text-navy-900">{cond.label}</div>
                  <div className="text-xs text-slate-600">{cond.hint}</div>
                </div>
              </label>
            ))}
          </div>

          <input
            type="text"
            value={form.conditionNotes}
            onChange={(e) => setForm({ ...form, conditionNotes: e.target.value })}
            placeholder="Optional condition note (e.g., light pencil marks in ch. 2, battery fresh)"
            className="mt-2.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
          />
        </div>

        {/* Price or Free Giveaway */}
        <div className="grid gap-4 sm:grid-cols-2 sm:items-end">
          <div>
            <label className="block text-sm font-bold text-navy-900">Price (₹) *</label>
            <input
              type="number"
              min="0"
              max="100000"
              disabled={form.isFree}
              required={!form.isFree}
              value={form.isFree ? '0' : form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              placeholder="e.g., 350"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm disabled:bg-slate-100 focus:border-teal-500 focus:outline-none"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-bold text-teal-800">
            <input
              type="checkbox"
              checked={form.isFree}
              onChange={(e) =>
                setForm({
                  ...form,
                  isFree: e.target.checked,
                  price: e.target.checked ? '0' : form.price,
                })
              }
              className="rounded text-teal-600 focus:ring-teal-500"
            />
            Give away for FREE (₹0)
          </label>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-bold text-navy-900">Description *</label>
          <textarea
            required
            rows={4}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Share which semester/course this is useful for, what is included, and any helpful details..."
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
          />
        </div>

        {/* Public Campus Handover Point */}
        <div>
          <label className="block text-sm font-bold text-navy-900">
            Public Campus Handover Point *
          </label>
          <input
            type="text"
            required
            value={form.handoverPoint}
            onChange={(e) => setForm({ ...form, handoverPoint: e.target.value })}
            placeholder="e.g., Central Library Entrance"
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {campusSpots.map((spot) => (
              <button
                key={spot}
                type="button"
                onClick={() => setForm({ ...form, handoverPoint: spot })}
                className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-teal-400 hover:bg-teal-50"
              >
                {spot}
              </button>
            ))}
          </div>
        </div>

        {/* Photo Guidance & Upload */}
        <div>
          <label className="block text-sm font-bold text-navy-900">Item Photos (up to 3)</label>
          <div className="mt-1.5 flex items-start gap-2 rounded-xl border border-navy-100 bg-navy-50/60 p-3 text-xs text-slate-700">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
            <span>
              <strong>Photo Guidance:</strong> Shoot in bright daylight showing the cover/model
              number and any wear so fellow students feel confident requesting your item.
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-teal-500 bg-teal-50/60 px-4 py-2.5 text-xs font-bold text-teal-800 hover:bg-teal-50">
              <Upload className="h-4 w-4" />
              {uploading ? 'Uploading...' : 'Upload JPG / PNG / WebP (Max 5MB)'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                <Camera className="h-3.5 w-3.5" /> Demo presets:
              </span>
              {SAMPLE_PRESETS.map((preset) => (
                <button
                  key={preset.url}
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      imageUrls: prev.imageUrls.includes(preset.url)
                        ? prev.imageUrls
                        : [...prev.imageUrls, preset.url].slice(0, 3),
                    }))
                  }
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-teal-400"
                >
                  + {preset.label}
                </button>
              ))}
            </div>
          </div>

          {form.imageUrls.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-3">
              {form.imageUrls.map((url, idx) => (
                <div key={idx} className="relative">
                  <img
                    src={resolveAssetUrl(url)}
                    alt={`Upload preview ${idx + 1}`}
                    className="h-24 w-28 rounded-xl border border-slate-200 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        imageUrls: prev.imageUrls.filter((_, i) => i !== idx),
                      }))
                    }
                    className="absolute -right-2 -top-2 rounded-full bg-navy-900 px-1.5 py-0.5 text-[10px] font-bold text-white"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <Link
            to="/browse"
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting || uploading}
            className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-navy-800 disabled:opacity-60"
          >
            <CheckCircle2 className="h-4 w-4 text-amber-400" />
            {submitting ? 'Publishing...' : 'Publish Campus Listing'}
          </button>
        </div>
      </form>
    </div>
  );
}
