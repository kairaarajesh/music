import React, { useState, useEffect } from 'react';
import Header from '../layout/Header';
import Hero from '../home/Hero';
import ExploreMore from '../home/ExploreMore';
import './HomePage.css';


const HomePage = ({ onNavigate }) => {
  return (
    <div className="home-page">
      <Hero onNavigate={onNavigate} />
      <ExploreMore onNavigate={onNavigate} />
    </div>
  );
};

export default HomePage;