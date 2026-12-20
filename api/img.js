const axios = require('axios');
// Proxy gambar komik (agar tidak diblokir hotlink). Hanya untuk host komikindo.
module.exports = async (req, res) => {
  try {
    const u = new URL(String(req.query.u || ''));
    if (u.protocol !== 'https:' || /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|\[)/i.test(u.hostname)) return res.status(403).end();
    const x = await axios.get(u.href, { responseType: 'arraybuffer', timeout: 20000, headers: { 'User-Agent': 'Mozilla/5.0', Referer: 'https://komikindo.ch/' } });
    res.setHeader('Content-Type', x.headers['content-type'] || 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.status(200).send(Buffer.from(x.data));
  } catch (e) { res.status(502).end(); }
};
