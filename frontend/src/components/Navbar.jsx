import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { HiOutlineMenu, HiOutlineX, HiOutlineBell, HiOutlineChatAlt2 } from 'react-icons/hi';
import { useAuth } from '../context/AuthContext';

const navLinks = [
  { to: '/marketplace', label: 'Marketplace' },
  { to: '/dashboard', label: 'Dashboard' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-moss-dark">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2">
          <span className="font-display text-2xl font-semibold text-linen">Re:Thread</span>
          <span className="hidden font-mono text-[10px] uppercase tracking-widest text-gold sm:inline">swap, don't shop</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `text-sm font-medium transition ${isActive ? 'text-gold' : 'text-linen/80 hover:text-linen'}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          {user ? (
            <>
              <Link to="/chat" aria-label="Messages" className="text-linen/80 hover:text-linen">
                <HiOutlineChatAlt2 className="h-5 w-5" />
              </Link>
              <Link to="/dashboard" aria-label="Notifications" className="text-linen/80 hover:text-linen">
                <HiOutlineBell className="h-5 w-5" />
              </Link>
              <Link to="/upload" className="btn-outline-clay !border-gold !text-gold hover:!bg-gold hover:!text-moss-dark">
                List an item
              </Link>
              <Link to="/profile" className="text-sm font-medium text-linen/80 hover:text-linen">
                {user.name?.split(' ')[0]}
              </Link>
              {user.role === 'admin' && (
                <Link to="/admin" className="text-sm font-medium text-gold">
                  Admin
                </Link>
              )}
              <button onClick={handleLogout} className="text-sm font-medium text-linen/60 hover:text-linen">
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-linen/80 hover:text-linen">
                Log in
              </Link>
              <Link to="/register" className="btn-primary !bg-gold !text-moss-dark hover:!bg-gold/90">
                Join free
              </Link>
            </>
          )}
        </div>

        <button className="text-linen md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">
          {open ? <HiOutlineX className="h-6 w-6" /> : <HiOutlineMenu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-linen/10 bg-moss-dark px-4 pb-4 md:hidden">
          <div className="flex flex-col gap-3 pt-3">
            {navLinks.map((link) => (
              <Link key={link.to} to={link.to} className="text-linen/90" onClick={() => setOpen(false)}>
                {link.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link to="/upload" className="text-gold" onClick={() => setOpen(false)}>List an item</Link>
                <Link to="/chat" className="text-linen/90" onClick={() => setOpen(false)}>Messages</Link>
                <Link to="/profile" className="text-linen/90" onClick={() => setOpen(false)}>Profile</Link>
                {user.role === 'admin' && (
                  <Link to="/admin" className="text-gold" onClick={() => setOpen(false)}>Admin</Link>
                )}
                <button onClick={handleLogout} className="text-left text-linen/60">Log out</button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-linen/90" onClick={() => setOpen(false)}>Log in</Link>
                <Link to="/register" className="text-gold" onClick={() => setOpen(false)}>Join free</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
