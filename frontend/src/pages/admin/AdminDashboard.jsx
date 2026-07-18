import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { adminApi } from '../../api/endpoints';
import { Spinner } from '../../components/UI';

export default function AdminDashboard() {
  const [cards, setCards] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([adminApi.getDashboard(), adminApi.getAnalytics()]).then(([d, a]) => {
      setCards(d.data.cards);
      setAnalytics(a.data);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="flex min-h-[60vh] items-center justify-center"><Spinner /></div>;

  const categoryData = analytics.popularCategories.map((c) => ({ name: c._id || 'Unknown', count: c.count }));
  const cityData = analytics.activeCities.map((c) => ({ name: c._id || 'Unknown', count: c.count }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <p className="eyebrow">Admin</p>
      <h1 className="mt-2 text-3xl">Platform overview</h1>

      <div className="mt-4 flex gap-3">
        <Link to="/admin/users" className="btn-secondary !px-4 !py-2 text-sm">Manage users</Link>
        <Link to="/admin/listings" className="btn-secondary !px-4 !py-2 text-sm">Manage listings</Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <StatCard label="Total users" value={cards.totalUsers} />
        <StatCard label="Total listings" value={cards.totalListings} />
        <StatCard label="Active listings" value={cards.activeListings} />
        <StatCard label="Pending requests" value={cards.pendingRequests} />
        <StatCard label="Completed swaps" value={cards.completedSwaps} />
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="card p-6">
          <h2 className="mb-4 text-lg font-semibold text-ink">Popular categories</h2>
          {categoryData.length === 0 ? <p className="text-sm text-ink/50">No data yet.</p> : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#23201915" />
                <XAxis dataKey="name" stroke="#232019" fontSize={12} />
                <YAxis stroke="#232019" fontSize={12} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#4C7A5E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card p-6">
          <h2 className="mb-4 text-lg font-semibold text-ink">Most active cities</h2>
          {cityData.length === 0 ? <p className="text-sm text-ink/50">No data yet.</p> : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={cityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#23201915" />
                <XAxis dataKey="name" stroke="#232019" fontSize={12} />
                <YAxis stroke="#232019" fontSize={12} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#96603D" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="mt-6 card p-6">
        <h2 className="mb-4 text-lg font-semibold text-ink">Top brands listed</h2>
        <div className="flex flex-wrap gap-2">
          {analytics.topBrands.map((b) => (
            <span key={b._id} className="rounded-full bg-fern/10 px-3 py-1 text-sm text-fern-dark">
              {b._id || 'Unbranded'} · {b.count}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="card p-4">
      <p className="text-xs uppercase tracking-wide text-ink/40">{label}</p>
      <p className="mt-1 font-display text-3xl text-moss-dark">{value}</p>
    </div>
  );
}
