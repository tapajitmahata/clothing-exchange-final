import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HiOutlineUpload, HiOutlineSwitchHorizontal, HiOutlineSparkles } from 'react-icons/hi';
import { listingApi } from '../api/endpoints';
import ItemCard from '../components/ItemCard';
import { Spinner } from '../components/UI';

const steps = [
  { icon: HiOutlineUpload, title: 'List what you\'ve outgrown', body: 'Photograph a piece, note its brand, size, and condition — we estimate a fair swap score automatically.' },
  { icon: HiOutlineSwitchHorizontal, title: 'Offer a fair trade', body: 'Browse nearby wardrobes and propose one of your own items in exchange. See the fairness match before you send it.' },
  { icon: HiOutlineSparkles, title: 'Confirm and swap', body: 'Chat to agree on handover details, then mark the swap complete once both garments have found a new home.' },
];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listingApi
      .getAll({ limit: 4, sort: 'value' })
      .then((res) => setFeatured(res.data.listings))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="bg-moss-dark text-linen">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 md:grid-cols-2 md:items-center lg:px-8">
          <div>
            <p className="eyebrow text-gold">No money. Just wardrobes.</p>
            <h1 className="mt-4 font-display text-5xl font-semibold leading-[1.05] text-linen sm:text-6xl">
              Trade the clothes you don't wear for ones you will.
            </h1>
            <p className="mt-6 max-w-lg text-linen/70">
              Re:Thread turns your closet into currency. List a piece, browse what your city has to offer,
              and propose a swap — our fairness score keeps every exchange honest.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/marketplace" className="btn-primary !bg-gold !text-moss-dark hover:!bg-gold/90">
                Browse the marketplace
              </Link>
              <Link to="/upload" className="btn-secondary !border-linen/40 !text-linen hover:!bg-linen/10">
                List your first item
              </Link>
            </div>
          </div>

          {/* Signature: swap ledger card */}
          <div className="card mx-auto w-full max-w-sm border-linen/10 bg-linen p-6">
            <p className="eyebrow">Sample swap ledger</p>
            <div className="mt-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-ink/50">You offer</p>
                <p className="font-display text-lg font-semibold">Denim Jacket</p>
                <p className="font-mono text-sm text-fern-dark">Score 620</p>
              </div>
              <HiOutlineSwitchHorizontal className="h-6 w-6 text-clay" />
              <div className="text-right">
                <p className="text-xs text-ink/50">You receive</p>
                <p className="font-display text-lg font-semibold">Wool Coat</p>
                <p className="font-mono text-sm text-fern-dark">Score 590</p>
              </div>
            </div>
            <div className="stitch-divider my-4 text-ink/15" />
            <div className="flex items-center justify-between">
              <span className="text-sm text-ink/60">Fairness match</span>
              <span className="font-mono text-lg font-semibold text-moss-dark">95%</span>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <p className="eyebrow">How a swap works</p>
        <h2 className="mt-2 max-w-xl text-3xl">Three steps, zero transactions.</h2>
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {steps.map((step, i) => (
            <div key={step.title} className="relative">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-fern/15 text-fern-dark">
                <step.icon className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-ink">{step.title}</h3>
              <p className="mt-2 text-sm text-ink/60">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured listings */}
      <section className="bg-linen-dark/40 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between">
            <div>
              <p className="eyebrow">Fresh on the rack</p>
              <h2 className="mt-2 text-3xl">Highest swap-score listings this week</h2>
            </div>
            <Link to="/marketplace" className="hidden text-sm font-semibold text-fern-dark hover:underline sm:block">
              View all →
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center py-16"><Spinner /></div>
          ) : featured.length === 0 ? (
            <p className="mt-8 text-ink/60">No listings yet — be the first to list an item.</p>
          ) : (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((item) => <ItemCard key={item._id} item={item} />)}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
