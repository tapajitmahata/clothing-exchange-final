import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { swapApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { Spinner, StatusBadge, EmptyState } from '../components/UI';

export default function SwapRequests() {
  const { user } = useAuth();
  const [tab, setTab] = useState('received');
  const [swaps, setSwaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const fetchSwaps = useCallback(async () => {
    setLoading(true);
    const res = await swapApi.getAll({ type: tab });
    setSwaps(res.data.swaps);
    setLoading(false);
  }, [tab]);

  useEffect(() => { fetchSwaps(); }, [fetchSwaps]);

  const respond = async (id, status) => {
    setBusyId(id);
    try {
      await swapApi.update(id, status);
      await fetchSwaps();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <p className="eyebrow">Swap activity</p>
      <h1 className="mt-2 text-3xl">Your swap requests</h1>

      <div className="mt-6 flex gap-2">
        {['received', 'sent'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-full px-4 py-2 text-sm font-medium capitalize ${tab === t ? 'bg-moss text-linen' : 'bg-white text-ink/60 hover:bg-moss/10'}`}
          >
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner /></div>
      ) : swaps.length === 0 ? (
        <div className="mt-8">
          <EmptyState title={`No ${tab} swap requests`} subtitle="Once you send or receive a swap offer, it'll show up here." />
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {swaps.map((swap) => {
            const isRecipient = swap.recipient._id === user._id || swap.recipient === user._id;
            return (
              <div key={swap._id} className="card p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-sm">
                    <ItemChip item={swap.offeredItem} label="Offered" />
                    <span className="text-ink/40">⇄</span>
                    <ItemChip item={swap.requestedItem} label="Requested" />
                  </div>
                  <StatusBadge status={swap.status} />
                </div>

                <div className="mt-3 flex items-center justify-between text-xs text-ink/50">
                  <span>Fairness match: <span className="font-mono text-fern-dark">{swap.fairnessPercentage}%</span></span>
                  <span>{new Date(swap.createdAt).toLocaleDateString()}</span>
                </div>

                {swap.message && <p className="mt-3 text-sm text-ink/70">"{swap.message}"</p>}

                {swap.status === 'Pending' && isRecipient && (
                  <div className="mt-4 flex gap-3">
                    <button disabled={busyId === swap._id} onClick={() => respond(swap._id, 'Accepted')} className="btn-primary !px-4 !py-2 text-xs">Accept</button>
                    <button disabled={busyId === swap._id} onClick={() => respond(swap._id, 'Rejected')} className="btn-secondary !px-4 !py-2 text-xs">Reject</button>
                  </div>
                )}
                {swap.status === 'Pending' && !isRecipient && (
                  <div className="mt-4">
                    <button disabled={busyId === swap._id} onClick={() => respond(swap._id, 'Cancelled')} className="btn-secondary !px-4 !py-2 text-xs">Cancel request</button>
                  </div>
                )}
                {swap.status === 'Accepted' && (
                  <div className="mt-4">
                    <button disabled={busyId === swap._id} onClick={() => respond(swap._id, 'Completed')} className="btn-primary !px-4 !py-2 text-xs">Mark as completed</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ItemChip({ item, label }) {
  if (!item) return null;
  return (
    <Link to={`/item/${item._id}`} className="hover:underline">
      <span className="text-xs text-ink/40">{label}: </span>
      <span className="font-medium text-ink">{item.title}</span>
    </Link>
  );
}
