import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  PlayCircle,
  Search,
  Sparkles,
} from 'lucide-react';

export function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700">
          <Sparkles className="h-3.5 w-3.5 text-amber-500" />
          Campus-First Circular Economy
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-navy-900 sm:text-4xl">
          How KitLoop Works
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
          Discover affordable textbooks, calculators, lab kits, and hostel essentials from fellow
          students on your own campus — without scrolling through scattered chat groups.
        </p>
      </div>

      {/* 5-step flow from PDF Page 4 */}
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          {
            n: '01',
            title: 'Sign in & select campus',
            desc: 'Choose your Gurugram campus so listings stay hyper-local.',
          },
          {
            n: '02',
            title: 'Seller posts item',
            desc: 'Add title, category, required condition, price (or ₹0 free), photo & handover spot.',
          },
          {
            n: '03',
            title: 'Buyer searches & filters',
            desc: 'Filter by keyword, category, condition, price, or free giveaways.',
          },
          {
            n: '04',
            title: 'Send interest request',
            desc: 'Buyer sends a message; seller accepts, declines, or replies with a time.',
          },
          {
            n: '05',
            title: 'Meet & update status',
            desc: 'Meet at a public campus spot and mark Reserved, Sold, or Given Away.',
          },
        ].map((step) => (
          <div
            key={step.n}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="text-xs font-extrabold text-teal-600">STEP {step.n}</div>
            <h2 className="mt-1.5 text-base font-bold text-navy-900">{step.title}</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{step.desc}</p>
          </div>
        ))}
      </div>

      {/* Fair comparison table from PDF Page 5 */}
      <div className="mt-12 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 bg-navy-900 px-6 py-4 text-white">
          <h2 className="text-lg font-extrabold">How KitLoop Differs from Existing Channels</h2>
          <p className="text-xs text-slate-300">
            KitLoop is narrower by design — focused on a structured campus-specific layer.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-600">
              <tr>
                <th className="px-6 py-3">Alternative</th>
                <th className="px-6 py-3">What It Does Well</th>
                <th className="px-6 py-3">KitLoop&apos;s Campus Focus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              <tr>
                <td className="px-6 py-3.5 font-bold text-navy-900">OLX</td>
                <td className="px-6 py-3.5 text-slate-600">Broad city-wide used goods</td>
                <td className="px-6 py-3.5 font-medium text-teal-800">
                  Campus-focused academic categories &amp; local student community
                </td>
              </tr>
              <tr>
                <td className="px-6 py-3.5 font-bold text-navy-900">Facebook Marketplace / Groups</td>
                <td className="px-6 py-3.5 text-slate-600">Local discovery &amp; community feed</td>
                <td className="px-6 py-3.5 font-medium text-teal-800">
                  Structured student listings with required condition &amp; campus handover spots
                </td>
              </tr>
              <tr>
                <td className="px-6 py-3.5 font-bold text-navy-900">WhatsApp / Telegram Groups</td>
                <td className="px-6 py-3.5 text-slate-600">Familiar &amp; quick to post</td>
                <td className="px-6 py-3.5 font-medium text-teal-800">
                  Searchable catalogue, filters, and visible Available / Reserved / Sold status
                </td>
              </tr>
              <tr>
                <td className="px-6 py-3.5 font-bold text-navy-900">Friends / Seniors</td>
                <td className="px-6 py-3.5 text-slate-600">Relationship-based trust</td>
                <td className="px-6 py-3.5 font-medium text-teal-800">
                  Discovery beyond your immediate hostel or friend circle
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 3-Minute Live Demo Checklist (PDF Page 7) */}
      <div className="mt-10 rounded-2xl border border-teal-200 bg-teal-50/60 p-6">
        <div className="flex items-center gap-2 text-navy-900">
          <PlayCircle className="h-5 w-5 text-teal-600" />
          <h2 className="text-lg font-extrabold">Try the 3-Minute Live Demo Flow</h2>
        </div>
        <ol className="mt-4 space-y-2.5 text-sm text-slate-700">
          <li className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
            <span>
              Open <Link to="/" className="font-bold text-navy-900 underline">Home</Link> or{' '}
              <Link to="/browse" className="font-bold text-navy-900 underline">Browse</Link> to
              inspect categories and clearly badged Demo Listings.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
            <span>
              Go to <Link to="/login" className="font-bold text-navy-900 underline">Sign In</Link>{' '}
              and click <strong>Demo Seller</strong>, then create a textbook listing on{' '}
              <Link to="/sell" className="font-bold text-navy-900 underline">Sell an Item</Link>.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
            <span>
              Switch to <strong>Demo Buyer</strong>, search for your new listing, and send an
              interest request.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
            <span>
              Switch back to <strong>Demo Seller</strong> in{' '}
              <Link to="/dashboard" className="font-bold text-navy-900 underline">Dashboard</Link>{' '}
              to accept the request and mark the item Reserved or Sold.
            </span>
          </li>
        </ol>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            to="/browse"
            className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2 text-xs font-bold text-white"
          >
            <Search className="h-3.5 w-3.5" /> Browse Items
          </Link>
          <Link
            to="/sell"
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-bold text-white"
          >
            <ClipboardCheck className="h-3.5 w-3.5" /> Post a Listing
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
