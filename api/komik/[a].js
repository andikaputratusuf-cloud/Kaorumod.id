const wrap = require('../../lib/wrap'), K = require('../../lib/komikindo.js');
module.exports = (req, res) => wrap(async (q) => {
  switch (q.a) {
    case 'search': if (!q.q) throw Error('Parameter q wajib'); return K.search(q.q);
    case 'update': return K.komikTerbaru(+q.page || 1);
    case 'detail': if (!q.slug) throw Error('Parameter slug wajib'); return K.detailKomik(q.slug);
    case 'chapter': if (!q.slug) throw Error('Parameter slug wajib'); return K.streamChapter(q.slug);
    default: throw Error('Endpoint tidak dikenal');
  }
})(req, res);
