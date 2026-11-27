import axiosInstance from './axios.js';


export const extractVideoId = (url) => {
  if (!url) return null;
  const match = url.match(/[?&]v=([^&]+)/) || url.match(/youtu\.be\/([^?&]+)/);
  return match ? match[1] : null;
};

export const formatDuration = (seconds) => {
  if (!seconds || seconds < 0) return '--:--';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
};

export const allMusic = {
  getAll: (page = 1, limit = 50) =>
    axiosInstance.get('/music/all', { params: { page, limit } }),

  getFeatured: (limit = 6) =>
    axiosInstance.get('/music/featured', { params: { limit } }),

  getTop: (limit = 5) =>
    axiosInstance.get('/music/top', { params: { limit } }),

  trackPlay: (trackId) =>
    axiosInstance.post('/music/plays', { trackId }),
};


export const getMusic = {
  search: (query, limit = 50) =>
    axiosInstance.get('/music', { params: { q: query, limit } }),

  suggest: (query) =>
    axiosInstance.get('/music', { params: { q: query } }),
};


