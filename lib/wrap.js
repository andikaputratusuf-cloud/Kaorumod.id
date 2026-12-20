// Pembungkus respons seragam: { ok, data } / { ok:false, error }
module.exports = (fn) => async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try { res.status(200).json({ ok: true, data: await fn(req.query || {}) }); }
  catch (e) { res.status(500).json({ ok: false, error: String((e && e.message) || e) }); }
};
