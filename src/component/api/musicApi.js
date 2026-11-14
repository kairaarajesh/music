import axiosInstance from './axios.js';

export const allMusic = async () => {
  try {
    const response = await axiosInstance.get('/music/all');
    return response.data;
  } catch (error) {
    const message = error.response?.data?.message || 'Failed to fetch music';
    throw new Error(message);
  } 
};


export const getMusic = async ({ q = '', page = 1, limit } = {}) => {
  try {
    const params = { q, page };
    
     if (limit) {
      params.limit = limit;
    }
    const response = await axiosInstance.get('/music', {
      params, 
    });
    return response.data;
  } catch (error) {
    const message = error.response?.data?.message || 'Failed to fetch music';
    throw new Error(message);
  }
};


