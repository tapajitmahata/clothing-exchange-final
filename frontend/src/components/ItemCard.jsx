import React from 'react';
import { Link } from 'react-router-dom';
import { HiOutlineLocationMarker } from 'react-icons/hi';

const PLACEHOLDER = 'https://images.unsplash.com/photo-1520975954732-35dd22299614?q=80&w=600&auto=format&fit=crop';

export default function ItemCard({ item }) {
  const image = item.images?.[0] || PLACEHOLDER;

  return (
    <Link to={`/item/${item._id}`} className="card group block overflow-hidden transition hover:shadow-md">
      <div className="relative aspect-[4/5] overflow-hidden bg-linen-dark">
        <img
          src={image}
          alt={item.title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-moss-dark/90 px-3 py-1 font-mono text-[11px] text-linen">
          {item.condition}
        </span>
      </div>
      <div className="p-4">
        <p className="eyebrow">{item.brand || 'Unbranded'}</p>
        <h3 className="mt-1 truncate font-display text-lg font-semibold text-ink">{item.title}</h3>
        <div className="mt-2 flex items-center justify-between">
          <span className="font-mono text-sm text-fern-dark">Swap score {item.estimatedSwapValue}</span>
          <span className="text-xs text-ink/50">Size {item.size}</span>
        </div>
        {(item.city || item.state) && (
          <div className="mt-2 flex items-center gap-1 text-xs text-ink/50">
            <HiOutlineLocationMarker className="h-3.5 w-3.5" />
            <span>{[item.city, item.state].filter(Boolean).join(', ')}</span>
          </div>
        )}
      </div>
    </Link>
  );
}
