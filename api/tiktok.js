const axios = require('axios'), wrap = require('../lib/wrap');
module.exports = wrap(async (q) => {
  if (!q.url) throw Error('Parameter url wajib');
  const r = await axios.get('https://clooud.my.id/api/tiktokview/?url=' + encodeURIComponent(q.url), { timeout: 20000 });
  return r.data;
});
