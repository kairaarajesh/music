const CLIENT_ID = 'YOUR_CLIENT_ID';
const BASE = 'https://api.jamendo.com/v3.0/tracks/';

const mapTrack = (t) => ({
  id: `jamendo-${t.id}`,
  title: t.name,
  artist: t.artist_name,
  album: t.album_name,
  duration: Number(t.duration),
  thumbnail: t.image,
  audioUrl: t.audio,   // direct mp3 link
  url: t.shareurl,
  source: 'jamendo',
});

const request = async (params) => {
  const qs = new URLSearchParams({
    client_id: CLIENT_ID,
    format: 'json',
    audioformat: 'mp32',
    ...params,
  });
  const res = await fetch(`${BASE}?${qs.toString()}`);
  if (!res.ok) throw new Error(`Jamendo error ${res.status}`);
  const json = await res.json();
  if (json.headers && json.headers.status === 'failed') {
    throw new Error(json.headers.error_message || 'Jamendo request failed');
  }
  return (json.results || []).map(mapTrack);
};

export const jamendoMusic = {
  getAll: (limit = 25) => request({ limit, order: 'popularity_week' }),
  search: (query, limit = 25) => request({ limit, search: query }),
};