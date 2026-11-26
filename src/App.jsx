import React, { useState, useEffect } from 'react';
import Header from './component/layout/Header';
import HomePage from './component/page/HomePage';
import Music from './component/layout/Music';
import News from './component/layout/News';
import './App.css';

const App = () => {
  const [currentPage, setCurrentPage] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');

  /* ═══════════════════════════════════════════════════════
     1. URL helpers
  ═══════════════════════════════════════════════════════ */
  const pageToUrl = (page) => {
    if (page === 'home') return '/';
    return page; 
  };

  const urlToPage = (path) => {
    if (path === '/' || path === '') return 'home';
    return path; 
  };

  const navigate = (page) => {
    console.log('🧭 Navigating to:', page);
    setCurrentPage(page);
    const url = pageToUrl(page);
    window.history.pushState({ page }, '', url);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const handlePopState = (event) => {
      const path = window.location.pathname;
      const page = urlToPage(path);
      console.log('🔙 Browser nav:', path, '→', page);
      setCurrentPage(page);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const path = window.location.pathname;
    if (path && path !== '/') {
      const page = urlToPage(path);
      console.log('🔗 Initial URL:', path, '→', page);
      setCurrentPage(page);
    }
  }, []);

  const handleSearch = (query) => {
    setSearchQuery(query);
  };

  return (
    <div className="app">
      <Header
        currentPage={currentPage}
        onNavigate={navigate}
        onSearch={handleSearch}
      />

      <main className="app__main">
        {currentPage === 'home' && <HomePage onNavigate={navigate} />}
        {currentPage === '/music' && <Music />}
        {currentPage === '/news' && <News />}
        {/* Add more pages as you build them:
          {currentPage === '/podcasts' && <Podcasts />}
          {currentPage === '/matching' && <Matching />}
          {currentPage === '/search' && <Search query={searchQuery} />}
          {currentPage === '/profile' && <Profile />}
          {currentPage === '/notifications' && <Notifications />}
        */}
      </main>
    </div>
  );
};

export default App;