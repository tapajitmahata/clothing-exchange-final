import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { listingApi, uploadApi } from '../api/endpoints';

const CLOTHING_TYPES = ['Topwear', 'Bottomwear', 'Outerwear', 'Ethnic Wear', 'Footwear', 'Accessories', 'Innerwear', 'Other'];
const CATEGORIES = ['Men', 'Women', 'Kids', 'Unisex'];
const GENDERS = ['Male', 'Female', 'Unisex'];
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size', 'Other'];
const CONDITIONS = ['New with tags', 'Like New', 'Gently Used', 'Well Worn'];

const initialForm = {
  title: '', clothingType: '', category: '', brand: '', gender: 'Unisex', size: '',
  color: '', material: '', condition: '', description: '', city: '', state: '',
  ageInMonths: 0, imageUrl: '',
};

export default function UploadClothing() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [files, setFiles] = useState([]);
  const [coords, setCoords] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const useMyLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setError('Could not access your location — you can still list without it')
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      let images = form.imageUrl ? [form.imageUrl] : [];

      if (files.length > 0) {
        setUploading(true);
        const res = await uploadApi.images(files);
        images = [...images, ...res.data.urls];
        setUploading(false);
      }

      const payload = { ...form, images };
      delete payload.imageUrl;
      if (coords) {
        payload.lat = coords.lat;
        payload.lng = coords.lng;
      }

      const res = await listingApi.create(payload);
      navigate(`/item/${res.data.listing._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create listing');
    } finally {
      setLoading(false);
      setUploading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <p className="eyebrow">New listing</p>
      <h1 className="mt-2 text-3xl">List a clothing item</h1>
      <p className="mt-2 text-sm text-ink/60">
        Give as much detail as you can — we'll estimate a swap score automatically from brand, condition and category.
      </p>

      <form onSubmit={handleSubmit} className="card mt-8 space-y-5 p-6">
        {error && <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}

        <Field label="Title">
          <input required className="input-field" value={form.title} onChange={update('title')} placeholder="e.g. Levi's 511 Slim Fit Jeans" />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Clothing type">
            <select required className="input-field" value={form.clothingType} onChange={update('clothingType')}>
              <option value="">Select type</option>
              {CLOTHING_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Category">
            <select required className="input-field" value={form.category} onChange={update('category')}>
              <option value="">Select category</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Brand">
            <input className="input-field" value={form.brand} onChange={update('brand')} placeholder="e.g. Zara" />
          </Field>
          <Field label="Gender">
            <select className="input-field" value={form.gender} onChange={update('gender')}>
              {GENDERS.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Size">
            <select required className="input-field" value={form.size} onChange={update('size')}>
              <option value="">Select size</option>
              {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Condition">
            <select required className="input-field" value={form.condition} onChange={update('condition')}>
              <option value="">Select condition</option>
              {CONDITIONS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Color">
            <input className="input-field" value={form.color} onChange={update('color')} placeholder="e.g. Navy Blue" />
          </Field>
          <Field label="Material">
            <input className="input-field" value={form.material} onChange={update('material')} placeholder="e.g. Cotton" />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="City">
            <input className="input-field" value={form.city} onChange={update('city')} placeholder="e.g. Mumbai" />
          </Field>
          <Field label="State">
            <input className="input-field" value={form.state} onChange={update('state')} placeholder="e.g. Maharashtra" />
          </Field>
        </div>

        <Field label="Approximate age (months)">
          <input type="number" min="0" className="input-field" value={form.ageInMonths} onChange={update('ageInMonths')} />
        </Field>

        <Field label="Photos">
          <input
            type="file"
            accept="image/png,image/jpeg,image/jpg,image/webp"
            multiple
            className="input-field"
            onChange={(e) => setFiles(Array.from(e.target.files))}
          />
          <p className="mt-1 text-xs text-ink/40">Up to 6 images, 5MB each. Or paste a URL below instead.</p>
        </Field>

        <Field label="Image URL (optional, used if no photos are uploaded)">
          <input className="input-field" value={form.imageUrl} onChange={update('imageUrl')} placeholder="https://…" />
        </Field>

        <div className="flex items-center gap-3">
          <button type="button" onClick={useMyLocation} className="btn-outline-clay !py-2 text-xs">
            Use my current location
          </button>
          {coords && <span className="text-xs text-fern-dark">Location captured — enables nearby search</span>}
        </div>

        <Field label="Description">
          <textarea rows={4} className="input-field" value={form.description} onChange={update('description')} placeholder="Fit, wear history, why you're swapping it…" />
        </Field>

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {uploading ? 'Uploading photos…' : loading ? 'Publishing…' : 'Publish listing'}
        </button>
      </form>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-ink/70">{label}</label>
      {children}
    </div>
  );
}
