import { Link } from 'react-router-dom';
import {
  AlertOctagon,
  CheckCircle2,
  Eye,
  Info,
  MapPin,
  ShieldCheck,
} from 'lucide-react';

export function SafetyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="rounded-2xl bg-navy-900 p-6 text-white sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-teal-500/20 px-3 py-1 text-xs font-bold text-teal-200">
          <ShieldCheck className="h-4 w-4" />
          Campus Handover Guidelines
        </div>
        <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
          Safety &amp; Honest MVP Limitations
        </h1>
        <p className="mt-2 text-sm text-slate-300">
          KitLoop makes discovery easier within one campus, but real-world safety depends on
          meeting in public campus places and inspecting every item before payment.
        </p>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-teal-700">
            <MapPin className="h-5 w-5" />
            <h2 className="text-lg font-extrabold text-navy-900">Safe Handover Checklist</h2>
          </div>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
              Meet only at well-lit public campus locations (Central Library, Cafeteria Courtyard,
              Academic Lobby, Main Gate).
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
              Avoid late-night meetups or off-campus isolated spots; bring a friend for higher-value
              items like cycles.
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
              Inspect textbooks, calculator modes, and hostel appliances in person before paying.
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
              Never send advance UPI payments before seeing the item, and never share OTPs or
              sensitive personal IDs.
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-red-600">
            <AlertOctagon className="h-5 w-5" />
            <h2 className="text-lg font-extrabold text-navy-900">Prohibited &amp; Flagged Content</h2>
          </div>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
            <li className="flex items-start gap-2">
              <Eye className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
              Stolen goods, counterfeit IDs, prescription medicines, alcohol, tobacco, or weapons.
            </li>
            <li className="flex items-start gap-2">
              <Eye className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
              Leaked exam papers, paid assignment writing, or academic dishonesty services.
            </li>
            <li className="flex items-start gap-2">
              <Eye className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
              Misleading condition claims, spam, or commercial non-student resellers.
            </li>
          </ul>
          <Link
            to="/contact"
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-red-600 hover:underline"
          >
            Report a suspicious listing or issue →
          </Link>
        </div>
      </div>

      {/* Honest limitations from PDF Page 12 */}
      <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50/70 p-6">
        <div className="flex items-center gap-2 text-navy-900">
          <Info className="h-5 w-5 text-amber-600" />
          <h2 className="text-lg font-extrabold">Honest Limitations of This First Pilot Version</h2>
        </div>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-700">
          <li>
            Campus verification in the MVP may be manual or self-selected; do not assume all users
            are formally ID-verified or that transactions are risk-free.
          </li>
          <li>No payment escrow, shipping, delivery, or formal dispute resolution in the MVP.</li>
          <li>Listing status (Available / Reserved / Sold) is user-reported and may occasionally lag.</li>
          <li>
            Moderation is handled manually during the pilot using the report queue before automating.
          </li>
        </ul>
      </div>
    </div>
  );
}
