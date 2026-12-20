 // yt-dlp tidak bisa berjalan di Vercel (tidak ada binary/proses panjang).
module.exports = (req, res) => res.status(501).json({ ok: false, error: 'AIO Downloader butuh yt-dlp dan tidak didukung di Vercel. Jalankan di VPS lalu arahkan TOOLS_API ke server itu.' });
