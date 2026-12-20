const axios = require('axios'), { v4: uuid } = require('uuid'), wrap = require('../lib/wrap');
const B = 'https://3bic.com', UA = 'Mozilla/5.0 (Android 14; Mobile; rv:144.0) Gecko/144.0 Firefox/144.0';
module.exports = wrap(async (q) => {
  if (!q.url) throw Error('Parameter url wajib');
  const { data: d } = await axios.post(B + '/api/download', { url: q.url }, {
    headers: { 'Content-Type': 'application/json', 'User-Agent': UA, Referer: B + '/', Cookie: `session_id=${uuid()}; device_id=${uuid().replace(/-/g, '')}` },
    timeout: 20000 });
  const u = (x) => (!x ? null : x.startsWith('http') ? x : B + x);
  return { title: d.title, author: d.authorName, video: u(d.originalVideoUrl), cover: d.coverUrl };
});
