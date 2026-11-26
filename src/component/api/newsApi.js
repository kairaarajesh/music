import axiosInstance from './axios';

const API_KEY = 'pub_5f287d20d6e445668db92c307300a14a';

export const AllNews = {
  /**
   * GET all news with filters + pagination
   * @param {string} country
   * @param {string} language
   * @param {string} category
   * @param {number} page - page number (1, 2, 3...)
   */
  getAll: (country = 'in', language = 'ta', category = '', page = 1) =>
    axiosInstance.get('/news/all', {
      params: {
        apikey: API_KEY,
        country: country || undefined,
        language: language || undefined,
        category: category || undefined,
        page: page || 1,
      },
    }),
};

export const extractNewsArray = (res) => {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  if (Array.isArray(res.data)) return res.data;
  if (res.data && Array.isArray(res.data.data)) return res.data.data;
  if (res.data && Array.isArray(res.data.results)) return res.data.results;
  if (Array.isArray(res.results)) return res.results;
  if (Array.isArray(res.articles)) return res.articles;
  return [];
};

/* ── Extract nextPage info from response (if available) ── */
export const getNextPage = (res) => {
  if (!res) return null;
  if (res.nextPage) return res.nextPage;
  if (res.data && res.data.nextPage) return res.data.nextPage;
  return null;
};

export const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString.replace(' ', 'T'));
  return date.toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
};

export const timeAgo = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString.replace(' ', 'T'));
  const diffMs = new Date() - date;
  const diffMin = Math.floor(diffMs / 60000);
  const diffHrs = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHrs < 24) return `${diffHrs}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(dateString);
};

export const truncate = (text, max = 120) => {
  if (!text) return '';
  if (text.length <= max) return text;
  return text.substring(0, max).trim() + '…';
};

export const COUNTRIES = [
  { id: 'in', label: 'India' },
  { id: 'us', label: 'United States' },
  { id: 'gb', label: 'United Kingdom' },
  { id: 'au', label: 'Australia' },
  { id: 'ca', label: 'Canada' },
  { id: 'sg', label: 'Singapore' },
  { id: 'ae', label: 'UAE' },
  { id: 'ar', label: 'Argentina' },
  { id: 'at', label: 'Austria' },
  { id: 'be', label: 'Belgium' },
  { id: 'bg', label: 'Bulgaria' },
  { id: 'ch', label: 'Switzerland' },
  { id: 'cn', label: 'China' },
  { id: 'co', label: 'Colombia' },
  { id: 'cu', label: 'Cuba' },
  { id: 'cz', label: 'Czech Republic' },
  { id: 'de', label: 'Germany' },
  { id: 'eg', label: 'Egypt' },
  { id: 'fr', label: 'France' },
  { id: 'gr', label: 'Greece' },
  { id: 'hk', label: 'Hong Kong' },
  { id: 'hu', label: 'Hungary' },
  { id: 'id', label: 'Indonesia' },
  { id: 'ie', label: 'Ireland' },
  { id: 'il', label: 'Israel' },
  { id: 'jp', label: 'Japan' },
  { id: 'kr', label: 'South Korea' },
  { id: 'lt', label: 'Lithuania' },
  { id: 'lv', label: 'Latvia' },
  { id: 'ma', label: 'Morocco' },
  { id: 'mx', label: 'Mexico' },
  { id: 'my', label: 'Malaysia' },
  { id: 'ng', label: 'Nigeria' },
  { id: 'nl', label: 'Netherlands' },
  { id: 'no', label: 'Norway' },
  { id: 'nz', label: 'New Zealand' },
  { id: 'ph', label: 'Philippines' },
  { id: 'pl', label: 'Poland' },
  { id: 'pt', label: 'Portugal' },
  { id: 'ro', label: 'Romania' },
  { id: 'rs', label: 'Serbia' },
  { id: 'ru', label: 'Russia' },
  { id: 'sa', label: 'Saudi Arabia' },
  { id: 'se', label: 'Sweden' },
  { id: 'si', label: 'Slovenia' },
  { id: 'sk', label: 'Slovakia' },
  { id: 'th', label: 'Thailand' },
  { id: 'tr', label: 'Turkey' },
  { id: 'tw', label: 'Taiwan' },
  { id: 'ua', label: 'Ukraine' },
  { id: 've', label: 'Venezuela' },
  { id: 'za', label: 'South Africa' },
];

export const LANGUAGES = [
  { id: 'ta', label: 'Tamil' },
  { id: 'en', label: 'English' },
  { id: 'hi', label: 'Hindi' },
  { id: 'te', label: 'Telugu' },
  { id: 'ml', label: 'Malayalam' },
  { id: 'kn', label: 'Kannada' },
  { id: 'bn', label: 'Bengali' },
  { id: 'mr', label: 'Marathi' },
  { id: 'ar', label: 'Arabic' },
  { id: 'de', label: 'German' },
  { id: 'es', label: 'Spanish' },
  { id: 'fr', label: 'French' },
  { id: 'he', label: 'Hebrew' },
  { id: 'it', label: 'Italian' },
  { id: 'nl', label: 'Dutch' },
  { id: 'no', label: 'Norwegian' },
  { id: 'pt', label: 'Portuguese' },
  { id: 'ru', label: 'Russian' },
  { id: 'sv', label: 'Swedish' },
  { id: 'ud', label: 'Urdu' },
  { id: 'zh', label: 'Chinese' },
];

export const CATEGORIES = [
  { id: '', label: 'All Categories' },
  { id: 'top', label: 'Top Stories' },
  { id: 'health', label: 'Health' },
  { id: 'politics', label: 'Politics' },
  { id: 'sports', label: 'Sports' },
  { id: 'business', label: 'Business' },
  { id: 'technology', label: 'Technology' },
  { id: 'entertainment', label: 'Entertainment' },
  { id: 'world', label: 'World' },
  { id: 'science', label: 'Science' },
  { id: 'environment', label: 'Environment' },
  { id: 'food', label: 'Food' },
];