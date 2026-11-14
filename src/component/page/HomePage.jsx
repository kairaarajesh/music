import React, { useState, useEffect } from 'react';
import Header from '../layout/Header';
import Hero from '../home/Hero';
import ExploreMore from '../home/ExploreMore';
// import { musicApi } from '../api/musicApi';
// import { newsApi } from '../api/newsApi';
import './HomePage.css';

const HomePage = ({ onNavigate }) => {
  const [featured, setFeatured] = useState([]);
  const [topNews, setTopNews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [musicRes, newsRes] = await Promise.all([
          musicApi.getFeatured(4),
          newsApi.getTopStories(3),
        ]);
        setFeatured(musicRes?.data || []);
        setTopNews(newsRes?.data || []);
      } catch (err) {
        console.error('Failed to load home data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHomeData();
  }, []);

  return (
    <div className="home-page">
      <Hero onNavigate={onNavigate} />
      <ExploreMore onNavigate={onNavigate} />
    </div>
  );
};

export default HomePage;