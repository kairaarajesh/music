import React, { useState } from 'react';
import Icon from '../common/Icons';
import './Header.css';

const NAV_ITEMS = [
  { id: '/music', label: 'Music' },
  { id: '/podcasts', label: 'Podcasts' },
  { id: '/news', label: 'News' },
  { id: '/matching', label: 'Matching' },
];

/* ═══════════════════════════════════════════════════════
   SVG Logo — headphone + W + play button
   Matches the image: blue-purple gradient headphones
   with white "W" and play triangle
═══════════════════════════════════════════════════════ */
const Logo = ({ size = 36 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 40 40"
    fill="none"
    className="header__logo-svg"
  >
    <defs>
      <linearGradient id="logo-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#6366f1" />
        <stop offset="50%" stopColor="#7c3aed" />
        <stop offset="100%" stopColor="#8b5cf6" />
      </linearGradient>
    </defs>

    {/* Background rounded square */}
    <rect width="40" height="40" rx="10" fill="url(#logo-gradient)" />

    {/* Headphone band (arc) */}
    <path
      d="M10 22 Q10 11 20 11 Q30 11 30 22"
      fill="none"
      stroke="white"
      strokeWidth="2.5"
      strokeLinecap="round"
    />

    {/* Left ear cup */}
    <rect x="8" y="21" width="7" height="11" rx="3" fill="white" />

    {/* Right ear cup */}
    <rect x="25" y="21" width="7" height="11" rx="3" fill="white" />

    {/* W letter — two V shapes */}
    <path
      d="M13 16 L16 22 L20 18 L24 22 L27 16"
      fill="none"
      stroke="url(#logo-gradient)"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Play triangle inside W */}
    <path d="M18.5 19 L22 21 L18.5 23 Z" fill="url(#logo-gradient)" />
  </svg>
);

const Header = ({ currentPage, onNavigate, onSearch }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchValue.trim()) {
      onSearch(searchValue);
      onNavigate('/search');
      setMenuOpen(false);
    }
  };

  const handleNav = (id) => {
    onNavigate(id);
    setMenuOpen(false);
  };

  return (
    <header className="header">
      <div className="header__inner">

        {/* ═══ LEFT: Logo ═══ */}
        <div className="header__left">
          <div className="header__logo" onClick={() => handleNav('home')}>
            {/* SVG logo (replaces old headphone icon) */}
            <Logo size={36} />
            <span className="header__logo-text">Omnivo</span>
          </div>
        </div>

        {/* ═══ CENTER: Nav items ═══ */}
        <nav className="header__nav">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              className={`header__nav-item ${currentPage === item.id ? 'is-active' : ''}`}
              onClick={() => handleNav(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* ═══ RIGHT: Actions ═══ */}
        <div className="header__right">
          {/* Search */}
          <form className="header__search" onSubmit={handleSearchSubmit}>
            <Icon name="search" size={18} className="header__search-icon" />
            <input
              type="text"
              placeholder="Search…"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              className={`header__search-input ${searchFocused ? 'is-focused' : ''}`}
            />
          </form>

          {/* Notifications */}
          <button
            className="header__icon-btn"
            onClick={() => handleNav('/notifications')}
            aria-label="Notifications"
          >
            <Icon name="bell" size={20} />
            <span className="header__badge">3</span>
          </button>

          {/* Profile */}
          <button
            className="header__avatar"
            onClick={() => handleNav('/profile')}
            aria-label="Profile"
          >
            <img src="https://picsum.photos/seed/wm-user/80/80" alt="You" />
          </button>

          {/* Hamburger (mobile) */}
          <button
            className="header__icon-btn header__hamburger"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Menu"
          >
            <Icon name={menuOpen ? 'close' : 'menu'} size={22} />
          </button>
        </div>
      </div>

      {/* ── Mobile nav ── */}
      {menuOpen && (
        <div className="header__mobile-menu">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              className={`header__nav-item ${currentPage === item.id ? 'is-active' : ''}`}
              onClick={() => handleNav(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
};

export default Header;