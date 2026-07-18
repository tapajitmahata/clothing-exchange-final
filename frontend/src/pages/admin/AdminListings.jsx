import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/endpoints';
import { Spinner, StatusBadge } from '../../components/UI';

export default function AdminListings() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const fetchListings = useCallback(async () => {
    setLoading(true);
    const res = await adminApi.getListings({});
    setListings(res.data.listings);
    setLoading(false);
  }, []);

  useEffect(() => { fetchListings(); }, [fetchListings]);

  const remove = async (id) => {
    setBusyId(id);
    await adminApi.removeListing(id);
    await fetchListings();
    setBusyId(null);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <p className="eyebrow">Admin</p>
      <h1 className="mt-2 text-3xl">Manage listings</h1>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner /></div>
      ) : (
        <div className="mt-6 overflow-x-auto card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-ink/10 text-xs uppercase tracking-wide text-ink/40">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Owner</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Reported</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {listings.map((l) => (
                <tr key={l._id} className="border-b border-ink/5">
                  <td className="px-4 py-3 font-medium text-ink">
                    <Link to={`/item/${l._id}`} className="hover:underline">{l.title}</Link>
                  </td>
                  <td className="px-4 py-3 text-ink/60">{l.owner?.name}</td>
                  <td className="px-4 py-3">
                    {l.isRemovedByAdmin ? <StatusBadge status="Unavailable" /> : <StatusBadge status={l.availabilityStatus} />}
                  </td>
                  <td className="px-4 py-3 text-ink/60">{l.isReported ? 'Yes' : 'No'}</td>
                  <td className="px-4 py-3">
                    {!l.isRemovedByAdmin && (
                      <button
                        disabled={busyId === l._id}
                        onClick={() => remove(l._id)}
                        className="text-xs font-semibold text-red-600 hover:underline"
                      >
                        Remove listing
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
