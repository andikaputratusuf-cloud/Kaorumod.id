const axios = require('axios'), wrap = require('../lib/wrap');
const H = 'https://kol.id', UA = 'Mozilla/5.0 (Android 14; Mobile; rv:144.0) Gecko/144.0 Firefox/144.0';
module.exports = wrap(async (q) => {
  if (!q.url) throw Error('Parameter url wajib');
  const p = await axios.get(H + '/download-video/instagram', { headers: { 'User-Agent': UA }, timeout: 20000 });
  const t = (p.data.match(/name="_token"\s+value="([^"]+)"/) || p.data.match(/csrf-token"\s+content="([^"]+)"/) || [])[1];
  if (!t) throw Error('Token tidak ditemukan');
  const ck = (p.headers['set-cookie'] || []).map((c) => c.split(';')[0]).join('; ');
  const { data: r } = await axios.post(H + '/api/v2/downloader/instagram', new URLSearchParams({ url: q.url, _token: t }).toString(), {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', 'X-Requested-With': 'XMLHttpRequest', 'User-Agent': UA, Referer: H + '/download-video/instagram', Origin: H, Cookie: ck }, timeout: 20000 });
  if (!(r.sukses || r.success)) throw Error(r.message || 'Gagal dari kol.id');
  const d = r.data || {}, l = d.unduhan || d.downloads || d.medias || d.links || d.results || [];
  return { title: d.title || null, thumbnail: d.thumbnail || d.thumb || d.cover || '',
    downloads: l.map((x, i) => { const u = (x.url || x.link || x.src || x.download_url || '').replace(/\\\//g, '/');
      return { url: u, type: /\.mp4/.test(u) || x.type == 'video' ? 'video' : 'image', label: x.label || x.quality || 'Media ' + (i + 1) }; }).filter((x) => x.url) };
});
