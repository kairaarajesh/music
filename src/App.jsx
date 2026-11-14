import React, { useState } from 'react';
import Header from './component/layout/Header';
import HomePage from './component/page/HomePage';
import Music from './component/layout/Music';
import './App.css';

const App = () => {
  const [currentPage, setCurrentPage] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');

  const navigate = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearch = (query) => setSearchQuery(query);

  return (
    <div className="app">
      <Header
        currentPage={currentPage}
        onNavigate={navigate}
        onSearch={handleSearch}
      />
      <main className="app__main">
        {currentPage === 'home' && <HomePage onNavigate={navigate} />}
        {currentPage === 'music' && <Music />}
        {/* Add other pages here as you build them:
          {currentPage === 'podcasts' && <PodcastsPage />}
          {currentPage === 'news' && <NewsPage />}
          {currentPage === 'matching' && <MatchingPage />}
          {currentPage === 'search' && <SearchPage query={searchQuery} />}
          {currentPage === 'profile' && <ProfilePage />}
          {currentPage === 'notifications' && <NotificationsPage />}
        */}
      </main>
    </div>
  );
};

export default App;