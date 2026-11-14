import React, { useState } from 'react';
import Icon from '../common/Icons';
import './Header.css';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'music', label: 'Music' },
  { id: 'podcasts', label: 'Podcasts' },
  { id: 'news', label: 'News' },
  { id: 'matching', label: 'Matching' },
];

const Header = ({ currentPage, onNavigate, onSearch }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchValue.trim()) {
      onSearch(searchValue);
      onNavigate('search');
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
        {/* Logo */}
        <div className="header__logo" onClick={() => handleNav('home')}>
          <div className="header__logo-mark">
            <Icon name="headphone" size={20} />
          </div>
          <span className="header__logo-text">Omnivo</span>
        </div>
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

        <form className="header__search" onSubmit={handleSearchSubmit}>
          <Icon name="search" size={18} className="header__search-icon" />
          <input
            type="text"
            placeholder="Search…"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onFocus={() => onNavigate('search')}
            className="header__search-input"
          />
        </form>

        {/* Actions */}
        <button className="header__icon-btn" onClick={() => handleNav('notifications')} aria-label="Notifications">
          <Icon name="bell" size={20} />
          <span className="header__badge">3</span>
        </button>

        <button className="header__avatar" onClick={() => handleNav('profile')} aria-label="Profile">
          <img src="https://picsum.photos/seed/wm-user/80/80" alt="You" />
        </button>

        <button className="header__icon-btn header__hamburger" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
          <Icon name={menuOpen ? 'close' : 'home'} size={22} />
        </button>
      </div>

      {/* Mobile nav */}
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