import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { listingApi, swapApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { Spinner } from '../components/UI';
import ItemCard from '../components/ItemCard';

export default function UserDashboard() {
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [swaps, setSwaps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([listingApi.getMine(), swapApi.getAll({})]).then(([l, s]) => {
      setListings(l.data.listings);
      setSwaps(s.data.swaps);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="flex min-h-[60vh] items-center justify-center"><Spinner /></div>;

  const pending = swaps.filter((s) => s.status === 'Pending').length;
  const accepted = swaps.filter((s) => s.status === 'Accepted').length;
  const completed = swaps.filter((s) => s.status === 'Completed').length;

  // Build monthly growth chart from listing creation dates
  const monthly = {};
  listings.forEach((l) => {
    const key = new Date(l.createdAt).toLocaleDateString('en-US', { month: 'short' });
    monthly[key] = (monthly[key] || 0) + 1;
  });
  const chartData = Object.entries(monthly).map(([month, count]) => ({ month, count }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <p className="eyebrow">Dashboard</p>
      <h1 className="mt-2 text-3xl">Welcome back, {user.name?.split(' ')[0]}</h1>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Total listings" value={listings.length} />
        <StatCard label="Pending requests" value={pending} />
        <StatCard label="Accepted swaps" value={accepted} />
        <StatCard label="Completed swaps" value={completed} />
        <StatCard label="Saved items" value={user.savedItems?.length || 0} />
      </div>

      <div className="mt-10 card p-6">
        <h2 className="mb-4 text-lg font-semibold text-ink">Listing growth</h2>
        {chartData.length === 0 ? (
          <p className="text-sm text-ink/50">List an item to start tracking growth.</p>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#23201915" />
              <XAxis dataKey="month" stroke="#232019" fontSize={12} />
              <YAxis stroke="#232019" fontSize={12} allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#4C7A5E" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="mt-10 flex items-center justify-between">
        <h2 className="text-2xl">Your listings</h2>
        <div className="flex gap-3">
          <Link to="/swap-requests" className="btn-secondary !px-4 !py-2 text-sm">View swap requests</Link>
          <Link to="/upload" className="btn-primary !px-4 !py-2 text-sm">List new item</Link>
        </div>
      </div>

      {listings.length === 0 ? (
        <p className="mt-6 text-sm text-ink/50">You haven't listed anything yet.</p>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {listings.map((item) => <ItemCard key={item._id} item={item} />)}
        </div>
      )}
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
