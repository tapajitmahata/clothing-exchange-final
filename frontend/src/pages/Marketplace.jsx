import React, { useEffect, useState, useCallback } from 'react';
import { listingApi } from '../api/endpoints';
import ItemCard from '../components/ItemCard';
import { Spinner, EmptyState } from '../components/UI';

const CATEGORIES = ['Men', 'Women', 'Kids', 'Unisex'];
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size', 'Other'];
const CONDITIONS = ['New with tags', 'Like New', 'Gently Used', 'Well Worn'];

export default function Marketplace() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', category: '', size: '', condition: '', sort: 'newest' });
  const [meta, setMeta] = useState({ total: 0, pages: 1 });
  const [page, setPage] = useState(1);
  const [nearby, setNearby] = useState(null); // { lat, lng }
  const [locating, setLocating] = useState(false);

  const findNearby = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setNearby({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
      },
      () => setLocating(false)
    );
  };

  const fetchListings = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.category) params.category = filters.category;
      if (filters.size) params.size = filters.size;
      if (filters.condition) params.condition = filters.condition;
      if (filters.sort) params.sort = filters.sort;
      if (nearby) {
        params.lat = nearby.lat;
        params.lng = nearby.lng;
        params.radiusKm = 25;
      }
      params.page = page;

      const res = await listingApi.getAll(params);
      setListings(res.data.listings);
      setMeta({ total: res.data.total, pages: res.data.pages });
    } catch (err) {
      // fail silently, empty state will show
    } finally {
      setLoading(false);
    }
  }, [filters, page, nearby]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  const updateFilter = (key, value) => {
    setPage(1);
    setFilters((f) => ({ ...f, [key]: value }));
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="eyebrow">Marketplace</p>
      <h1 className="mt-2 text-3xl">Browse clothing near you</h1>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <input
          className="input-field lg:col-span-2"
          placeholder="Search by title, brand, description…"
          value={filters.search}
          onChange={(e) => updateFilter('search', e.target.value)}
        />
        <select className="input-field" value={filters.category} onChange={(e) => updateFilter('category', e.target.value)}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className="input-field" value={filters.size} onChange={(e) => updateFilter('size', e.target.value)}>
          <option value="">All sizes</option>
          {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className="input-field" value={filters.condition} onChange={(e) => updateFilter('condition', e.target.value)}>
          <option value="">Any condition</option>
          {CONDITIONS.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink/50">
          {meta.total} item{meta.total !== 1 ? 's' : ''} found{nearby && ' · within 25km of you'}
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={() => (nearby ? setNearby(null) : findNearby())}
            className={`rounded-full px-4 py-2 text-xs font-semibold ${nearby ? 'bg-fern text-linen' : 'bg-white text-ink/60 hover:bg-fern/10'}`}
          >
            {locating ? 'Locating…' : nearby ? 'Nearby: on' : 'Search nearby'}
          </button>
          <select className="input-field w-auto" value={filters.sort} onChange={(e) => updateFilter('sort', e.target.value)} disabled={!!nearby}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="value">Highest swap score</option>
            <option value="brand">Brand A–Z</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner /></div>
      ) : listings.length === 0 ? (
        <div className="mt-10">
          <EmptyState title="No items match your filters" subtitle="Try broadening your search or check back soon as more people list clothing." />
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {listings.map((item) => <ItemCard key={item._id} item={item} />)}
          </div>

          {meta.pages > 1 && (
            <div className="mt-10 flex justify-center gap-2">
              {Array.from({ length: meta.pages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`h-9 w-9 rounded-full font-mono text-sm ${p === page ? 'bg-moss text-linen' : 'bg-white text-ink/60 hover:bg-moss/10'}`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
