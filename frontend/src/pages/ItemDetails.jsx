import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { HiOutlineLocationMarker, HiOutlineHeart, HiHeart, HiOutlineChatAlt2, HiOutlineFlag } from 'react-icons/hi';
import { listingApi, swapApi, reportApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { Spinner, StatusBadge } from '../components/UI';
import ItemCard from '../components/ItemCard';

export default function ItemDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [listing, setListing] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  const [myListings, setMyListings] = useState([]);
  const [showSwapForm, setShowSwapForm] = useState(false);
  const [offeredItem, setOfferedItem] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');

  const [showReportForm, setShowReportForm] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportSent, setReportSent] = useState(false);

  useEffect(() => {
    setLoading(true);
    listingApi
      .getOne(id)
      .then((res) => {
        setListing(res.data.listing);
        setSimilar(res.data.similarListings);
        setSaved(!!user?.savedItems?.includes(res.data.listing._id));
      })
      .finally(() => setLoading(false));
  }, [id, user]);

  const openSwapForm = async () => {
    if (!user) return navigate('/login', { state: { from: `/item/${id}` } });
    setShowSwapForm(true);
    if (myListings.length === 0) {
      const res = await listingApi.getMine();
      setMyListings(res.data.listings.filter((l) => l.availabilityStatus === 'Available'));
    }
  };

  const handleSave = async () => {
    if (!user) return navigate('/login');
    const res = await listingApi.toggleSave(listing._id);
    setSaved(res.data.saved);
  };

  const submitSwap = async (e) => {
    e.preventDefault();
    if (!offeredItem) return;
    setSubmitting(true);
    setFeedback('');
    try {
      const res = await swapApi.create({ offeredItem, requestedItem: listing._id, message });
      setFeedback(`Request sent! Fairness match: ${res.data.fairness.fairnessPercentage}%`);
      setShowSwapForm(false);
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Could not send swap request');
    } finally {
      setSubmitting(false);
    }
  };

  const submitReport = async (e) => {
    e.preventDefault();
    if (!reportReason.trim()) return;
    setReportSubmitting(true);
    try {
      await reportApi.create({ targetType: 'listing', targetId: listing._id, reason: reportReason });
      setReportSent(true);
      setShowReportForm(false);
    } catch (err) {
      // surfaced inline via reportSent staying false
    } finally {
      setReportSubmitting(false);
    }
  };

  if (loading) return <div className="flex min-h-[60vh] items-center justify-center"><Spinner /></div>;
  if (!listing) return <p className="p-10 text-center text-ink/60">Item not found.</p>;

  const isOwner = user && listing.owner._id === user._id;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid gap-10 md:grid-cols-2">
        <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-linen-dark">
          <img
            src={listing.images?.[0] || 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?q=80&w=800&auto=format&fit=crop'}
            alt={listing.title}
            className="h-full w-full object-cover"
          />
        </div>

        <div>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow">{listing.brand}</p>
              <h1 className="mt-1 text-3xl">{listing.title}</h1>
            </div>
            <StatusBadge status={listing.availabilityStatus} />
          </div>

          <div className="mt-3 flex items-center gap-1 text-sm text-ink/50">
            <HiOutlineLocationMarker className="h-4 w-4" />
            {[listing.city, listing.state].filter(Boolean).join(', ') || 'Location not specified'}
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
            <Detail label="Size" value={listing.size} />
            <Detail label="Condition" value={listing.condition} />
            <Detail label="Material" value={listing.material || '—'} />
            <Detail label="Color" value={listing.color || '—'} />
            <Detail label="Category" value={listing.category} />
            <Detail label="Swap score" value={listing.estimatedSwapValue} mono />
          </div>

          {listing.description && (
            <p className="mt-6 whitespace-pre-line text-sm leading-relaxed text-ink/70">{listing.description}</p>
          )}

          <div className="stitch-divider my-6 text-ink/15" />

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-fern/15 font-display text-fern-dark">
              {listing.owner?.name?.[0]}
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">{listing.owner?.name}</p>
              <p className="text-xs text-ink/50">{listing.owner?.bio || 'Member of Re:Thread'}</p>
            </div>
          </div>

          {!isOwner && (
            <div className="mt-8 flex flex-wrap gap-3">
              <button onClick={openSwapForm} className="btn-primary" disabled={listing.availabilityStatus !== 'Available'}>
                Send swap request
              </button>
              <Link to={user ? `/chat/${listing.owner?._id}` : '/login'} className="btn-secondary">
                <HiOutlineChatAlt2 className="h-4 w-4" /> Chat
              </Link>
              <button onClick={handleSave} className="btn-outline-clay">
                {saved ? <HiHeart className="h-4 w-4" /> : <HiOutlineHeart className="h-4 w-4" />}
                {saved ? 'Saved' : 'Save item'}
              </button>
              {user && !reportSent && (
                <button onClick={() => setShowReportForm((s) => !s)} className="text-xs font-medium text-ink/40 hover:text-clay">
                  <span className="inline-flex items-center gap-1"><HiOutlineFlag className="h-3.5 w-3.5" /> Report</span>
                </button>
              )}
            </div>
          )}

          {reportSent && <p className="mt-3 text-xs text-fern-dark">Thanks — our team will review this listing.</p>}

          {showReportForm && (
            <form onSubmit={submitReport} className="card mt-4 space-y-3 p-4">
              <label className="block text-sm font-medium text-ink/70">Why are you reporting this listing?</label>
              <textarea
                required
                rows={3}
                className="input-field"
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                placeholder="e.g. misleading condition, prohibited item, suspected scam…"
              />
              <div className="flex gap-3">
                <button type="submit" disabled={reportSubmitting} className="btn-outline-clay !py-2 text-xs">
                  {reportSubmitting ? 'Submitting…' : 'Submit report'}
                </button>
                <button type="button" onClick={() => setShowReportForm(false)} className="text-xs text-ink/50">Cancel</button>
              </div>
            </form>
          )}

          {feedback && <p className="mt-4 rounded-lg bg-fern/10 px-4 py-2 text-sm text-fern-dark">{feedback}</p>}

          {showSwapForm && (
            <form onSubmit={submitSwap} className="card mt-6 space-y-4 p-5">
              <h3 className="font-semibold text-ink">Choose an item to offer</h3>
              {myListings.length === 0 ? (
                <p className="text-sm text-ink/60">
                  You don't have any available listings yet. <Link to="/upload" className="text-fern-dark underline">List an item</Link> first.
                </p>
              ) : (
                <select required className="input-field" value={offeredItem} onChange={(e) => setOfferedItem(e.target.value)}>
                  <option value="">Select one of your items</option>
                  {myListings.map((l) => (
                    <option key={l._id} value={l._id}>{l.title} — score {l.estimatedSwapValue}</option>
                  ))}
                </select>
              )}
              <textarea
                className="input-field"
                rows={3}
                placeholder="Add a note (optional)"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <div className="flex gap-3">
                <button type="submit" disabled={submitting || myListings.length === 0} className="btn-primary">
                  {submitting ? 'Sending…' : 'Send request'}
                </button>
                <button type="button" onClick={() => setShowSwapForm(false)} className="btn-secondary">Cancel</button>
              </div>
            </form>
          )}
        </div>
      </div>

      {similar.length > 0 && (
        <div className="mt-16">
          <h2 className="text-2xl">Similar listings</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {similar.map((item) => <ItemCard key={item._id} item={item} />)}
          </div>
        </div>
      )}
    </div>
  );
}

function Detail({ label, value, mono }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-ink/40">{label}</p>
      <p className={`mt-0.5 font-medium text-ink ${mono ? 'font-mono text-fern-dark' : ''}`}>{value}</p>
    </div>
  );
}
