import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-24 bg-moss-dark text-linen/70">
      <div className="stitch-divider text-linen/20" />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div>
            <span className="font-display text-xl font-semibold text-linen">Re:Thread</span>
            <p className="mt-3 max-w-xs text-sm">
              A swap-first marketplace for clothes worth a second life. No money changes hands — just wardrobes.
            </p>
          </div>
          <div>
            <h4 className="eyebrow text-gold">Marketplace</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link to="/marketplace" className="hover:text-linen">Browse clothing</Link></li>
              <li><Link to="/upload" className="hover:text-linen">List an item</Link></li>
              <li><Link to="/dashboard" className="hover:text-linen">Your dashboard</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="eyebrow text-gold">Account</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link to="/login" className="hover:text-linen">Log in</Link></li>
              <li><Link to="/register" className="hover:text-linen">Create account</Link></li>
              <li><Link to="/profile" className="hover:text-linen">Profile settings</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="eyebrow text-gold">Impact</h4>
            <p className="mt-3 text-sm">
              Every completed swap keeps a garment out of a landfill for another season of wear.
            </p>
          </div>
        </div>
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-linen/10 pt-6 text-xs text-linen/50 sm:flex-row">
          <span>© {new Date().getFullYear()} Re:Thread. Built for sustainable fashion.</span>
          <span className="font-mono">v1.0.0 — academic demo build</span>
        </div>
      </div>
    </footer>
  );
}
