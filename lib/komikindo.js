const axios = require('axios');
const cheerio = require('cheerio');

const BASE = 'https://komikindo.ch';

const headers = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'id-ID,id;q=0.9,en;q=0.7',
  'Referer': BASE + '/',
};

async function fetch(url) {
  const { data } = await axios.get(url, { headers, timeout: 15000 });
  return cheerio.load(data);
}

function cleanText(text) {
  if (!text) return null;
  return text.replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
}
async function search(query) {
  const $ = await fetch(`${BASE}/?s=${encodeURIComponent(query)}`);
  const results = [];

  $('.bsx, .listupd .bs, .page-item-detail, .animposx, article').each((_, el) => {
    const $el = $(el);
    const link = $el.find('a').first().attr('href') || '';
    const title = $el.find('a').attr('title') || $el.find('.tt, .ttx, h2, h3, .entry-title').first().text().trim();
    const img = $el.find('img').attr('src') || $el.find('img').attr('data-src') || '';
    const type = $el.find('.type, .limit .ntip, [class*="type"]').first().text().trim();
    const chapter = $el.find('.epxs, .chapternum, .latest-chap, [class*="chapter"]').first().text().trim();
    const rating = $el.find('.numscore, .rating, [class*="rating"]').first().text().trim();

    if (link && title) {
      results.push({
        title: cleanText(title),
        link,
        slug: link.replace(BASE, '').replace('/komik/', '').replace(/\/$/, ''),
        cover: img,
        type: type || null,
        latestChapter: chapter || null,
        rating: rating || null,
      });
    }
  });

  return { endpoint: 'search', query, total: results.length, results };
}

async function daftarManga(page = 1) {
  const url = page > 1 ? `${BASE}/daftar-manga/page/${page}/` : `${BASE}/daftar-manga/`;
  const $ = await fetch(url);
  const results = [];

  $('.bsx, .listupd .bs, .page-item-detail, .animposx').each((_, el) => {
    const $el = $(el);
    const link = $el.find('a').first().attr('href') || '';
    const title = $el.find('a').attr('title') || $el.find('.tt, h2, h3').first().text().trim();
    const img = $el.find('img').attr('src') || $el.find('img').attr('data-src') || '';
    const type = $el.find('.type, .limit .ntip').first().text().trim();
    const chapter = $el.find('.epxs, .chapternum, .latest-chap').first().text().trim();

    if (link && title) {
      results.push({
        title: cleanText(title),
        link,
        slug: link.replace(BASE, '').replace('/komik/', '').replace(/\/$/, ''),
        cover: img,
        type: type || null,
        latestChapter: chapter || null,
      });
    }
  });

  const nextPage = $('.next, a[rel="next"]').attr('href');
  const totalPages = $('.pagination .page-numbers').last().text().trim() || null;

  return {
    endpoint: 'daftar-manga',
    page,
    totalPages: totalPages ? parseInt(totalPages) : null,
    hasNext: !!nextPage,
    nextPage: nextPage || null,
    total: results.length,
    results,
  };
}

async function komikTerbaru(page = 1) {
  const url = page > 1 ? `${BASE}/komik-terbaru/page/${page}/` : `${BASE}/komik-terbaru/`;
  const $ = await fetch(url);
  const results = [];

  $('.bsx, .listupd .bs, .page-item-detail, .animposx, article').each((_, el) => {
    const $el = $(el);
    const link = $el.find('a').first().attr('href') || '';
    const title = $el.find('a').attr('title') || $el.find('.tt, h2, h3, .entry-title').first().text().trim();
    const img = $el.find('img').attr('src') || $el.find('img').attr('data-src') || '';
    const type = $el.find('.type, .limit .ntip, [class*="type"]').first().text().trim();
    const chapter = $el.find('.epxs, .chapternum, .latest-chap, [class*="chapter"]').first().text().trim();
    const time = $el.find('.epxdate, [class*="date"], [class*="time"]').first().text().trim();

    if (link && title) {
      results.push({
        title: cleanText(title),
        link,
        slug: link.replace(BASE, '').replace('/komik/', '').replace(/\/$/, ''),
        cover: img,
        type: type || null,
        latestChapter: chapter || null,
        updatedAt: time || null,
      });
    }
  });

  const nextPage = $('.next, a[rel="next"]').attr('href');
  const totalPages = $('.pagination .page-numbers').last().text().trim() || null;

  return {
    endpoint: 'komik-terbaru',
    page,
    totalPages: totalPages ? parseInt(totalPages) : null,
    hasNext: !!nextPage,
    nextPage: nextPage || null,
    total: results.length,
    results,
  };
}

async function detailKomik(slug) {
  const url = resolveUrl(slug, 'komik');
  const $ = await fetch(url);

  const title = cleanText($('.entry-title, h1').first().text());
  const altTitle = cleanText($('.alter, .alternative, [class*="alter"]').first().text()) || null;
  const cover =
    $('.thumb img, .ts-image img, .wp-post-image').first().attr('src') ||
    $('.thumb img, .ts-image img, .wp-post-image').first().attr('data-src') ||
    '';

  const infoMap = {};
  $('.infotable tr, .infox .fmed, .spe span, .tsinfo .imptdt').each((_, el) => {
    const $el = $(el);
    const key = cleanText($el.find('b, th, strong, .imptdt-title').first().text()) || '';
    const val = cleanText($el.find('td, .imptdt-content').last().text()) ||
                cleanText($el.clone().children('b, th, strong, .imptdt-title').remove().end().text());
    if (key && val) infoMap[key.toLowerCase()] = val;
  });

  const status =
    cleanText($('.status, [class*="status"] i, [class*="status"] span').first().text()) ||
    infoMap['status'] || null;

  const author =
    cleanText($('.author a, [class*="author"] a, [class*="pengarang"] a').first().text()) ||
    cleanText($('.author, [class*="author"]').first().text()) ||
    infoMap['author'] || infoMap['pengarang'] || null;

  const artist =
    cleanText($('.artist a, [class*="artist"] a').first().text()) ||
    cleanText($('.artist, [class*="artist"]').first().text()) ||
    infoMap['artist'] || infoMap['ilustrator'] || null;

  const type =
    cleanText($('.type a, [class*="type"] a').first().text()) ||
    cleanText($('.type, [class*="type"]').first().text()) ||
    infoMap['type'] || infoMap['jenis'] || null;

  const released =
    cleanText($('.year, [class*="year"], [class*="rilis"]').first().text()) ||
    infoMap['released'] || infoMap['rilis'] || null;

  const rating =
    cleanText($('.numscore, .rating strong, [class*="rating"] strong, [class*="rating"] span.num').first().text()) ||
    null;

  const voters =
    cleanText($('.voters, [class*="voters"]').first().text()) ||
    null;

  let synopsis = '';
  $('.entry-content p, .synopsis p, .summary p, [class*="sinopsis"] p, [class*="desc"] p').each((_, el) => {
    const text = cleanText($(el).text());
    if (text && text.length > synopsis.length) synopsis = text;
  });
  if (!synopsis) {
    $('.entry-content, .synopsis, .summary, [class*="sinopsis"], [class*="desc"]').each((_, el) => {
      const text = cleanText($(el).text());
      if (text && text.length > synopsis.length) synopsis = text;
    });
  }
  synopsis = synopsis || null;

  const genres = [];
  $('.genre a, .mgen a, [class*="genre"] a, [class*="tag"] a').each((_, el) => {
    const g = cleanText($(el).text());
    if (g && !genres.includes(g)) genres.push(g);
  });

  const seenLinks = new Set();
  const chapters = [];

  function addChapter(chLink, chTitle, chDate) {
    if (!chLink || !chTitle) return;
    if (seenLinks.has(chLink)) return;
    seenLinks.add(chLink);
    chapters.push({
      title: cleanText(chTitle),
      link: chLink,
      slug: chLink.replace(BASE, '').replace(/^\//, '').replace(/\/$/, ''),
      date: chDate ? cleanText(chDate) : null,
    });
  }

  $('#chapterlist li, .clstyle li, .eplister li, [id*="chapterlist"] li, [class*="chapter-list"] li').each((_, el) => {
    const $el = $(el);
    const $a = $el.find('a').first();
    const chLink = $a.attr('href') || '';
    const chTitle =
      cleanText($a.find('.chapternum, .epl-num, [class*="num"]').first().text()) ||
      cleanText($a.text());
    const chDate = cleanText(
      $el.find('.chapterdate, .epl-date, [class*="date"], [class*="time"]').first().text()
    );
    addChapter(chLink, chTitle, chDate);
  });

  if (chapters.length === 0) {
    $('.chbox, .eph-num, .chap-left, .lchx').each((_, el) => {
      const $el = $(el);
      const $a = $el.is('a') ? $el : $el.find('a').first();
      const chLink = $a.attr('href') || '';
      const chTitle =
        cleanText($el.find('.chapternum').text()) ||
        cleanText($a.text());
      const chDate = cleanText($el.find('[class*="date"]').first().text());
      addChapter(chLink, chTitle, chDate);
    });
  }

  if (chapters.length === 0) {
    $('#chapterlist a, #chapter-list a, .ts-chl a, [id*="chapter"] a, [class*="chapterlist"] a').each((_, el) => {
      const $a = $(el);
      const chLink = $a.attr('href') || '';
      const chTitle = cleanText($a.text());
      if (chLink.includes(slug) && chTitle) {
        addChapter(chLink, chTitle, null);
      }
    });
  }

  if (chapters.length === 0) {
    $('a').each((_, el) => {
      const $a = $(el);
      const chLink = $a.attr('href') || '';
      const chTitle = cleanText($a.text());
      if (
        chLink.startsWith(BASE) &&
        (chLink.toLowerCase().includes('chapter') || chLink.toLowerCase().includes('-ch-')) &&
        chTitle.length > 0 &&
        chTitle.length < 120
      ) {
        addChapter(chLink, chTitle, null);
      }
    });
  }

  return {
    endpoint: 'detail',
    slug,
    title,
    alternativeTitle: altTitle,
    cover,
    status,
    author,
    artist,
    type,
    released,
    rating,
    voters,
    synopsis,
    genres: genres.length > 0 ? genres : [],
    totalChapters: chapters.length,
    chapters,
  };
}

function resolveUrl(input, prefix = '') {
  if (input.startsWith('http://') || input.startsWith('https://')) {
    return input.endsWith('/') ? input : input + '/';
  }
  const slug = input.replace(/^\//, '').replace(/\/$/, '');
  const path = prefix ? `${prefix}/${slug}/` : `${slug}/`;
  return `${BASE}/${path}`;
}

async function streamChapter(chapterSlug) {
  const url = resolveUrl(chapterSlug);
  const $ = await fetch(url);

  const chapterTitle = cleanText($('.entry-title, h1').first().text());

  const prevChapter =
    $('a.prev_page, .prev-page a, .ch-prev a, a[rel="prev"], .nav-prev a, [class*="prev"] a[href]').first().attr('href') ||
    null;
  const nextChapter =
    $('a.next_page, .next-page a, .ch-next a, a[rel="next"], .nav-next a, [class*="next"] a[href]').first().attr('href') ||
    null;

  const mangaTitle =
    cleanText($('.allc a, .series-title a, [class*="manga-title"] a, .breadcrumb a').last().text()) ||
    null;
  const mangaLink =
    $('.allc a, .series-title a, [class*="manga-title"] a').first().attr('href') ||
    null;

  const seenSrcs = new Set();
  const pages = [];

  function isValidImageUrl(src) {
    if (!src) return false;
    const s = src.trim();
    if (s.length < 10) return false;
    if (s.startsWith('data:')) return false;
    if (/blank\.(gif|png|jpg|webp)/i.test(s)) return false;
    return true;
  }

  function addPage(src, alt, width, height) {
    const s = (src || '').trim();
    if (!isValidImageUrl(s)) return;
    if (seenSrcs.has(s)) return;
    seenSrcs.add(s);
    pages.push({
      page: pages.length + 1,
      url: s,
      alt: alt || '',
      width: width ? parseInt(width) : null,
      height: height ? parseInt(height) : null,
    });
  }

  function extractFromImg($img) {
    const src =
      $img.attr('data-src') ||
      $img.attr('data-lazy-src') ||
      $img.attr('data-original') ||
      $img.attr('data-url') ||
      $img.attr('data-image') ||
      $img.attr('data-cfsrc') ||
      $img.attr('data-wpfc-original') ||
      $img.attr('src') ||
      '';
    addPage(src, $img.attr('alt') || '', $img.attr('width') || null, $img.attr('height') || null);
  }

  $('script').each((_, el) => {
    const code = $(el).html() || '';

    const tsMatch = code.match(/ts_reader\.run\((\{[\s\S]*?\})\)/);
    if (tsMatch) {
      try {
        const obj = JSON.parse(tsMatch[1]);
        (obj.sources || []).forEach(s => (s.images || []).forEach(u => addPage(u, '', null, null)));
      } catch (_) {}
    }

    const jsonImgMatches = [...code.matchAll(/"images"\s*:\s*(\[[\s\S]*?\])/g)];
    jsonImgMatches.forEach(m => {
      try { JSON.parse(m[1]).forEach(u => typeof u === 'string' && addPage(u, '', null, null)); } catch (_) {}
    });

    const varMatches = [...code.matchAll(/(?:var|let|const)\s+\w*(?:[Ii]mage|[Pp]age|[Cc]hapter)\w*\s*=\s*(\[[\s\S]*?\])/g)];
    varMatches.forEach(m => {
      try { JSON.parse(m[1]).forEach(u => typeof u === 'string' && addPage(u, '', null, null)); } catch (_) {}
    });

    const winMatches = [...code.matchAll(/(?:window|self)\.\w+\s*=\s*(\[[\s\S]*?\])/g)];
    winMatches.forEach(m => {
      try {
        JSON.parse(m[1]).forEach(u => {
          if (typeof u === 'string' && /\.(jpg|jpeg|png|webp|gif)/i.test(u)) addPage(u, '', null, null);
        });
      } catch (_) {}
    });
  });

  $([
    '#readerarea img',
    '.ts-main-image img',
    '.page-break img',
    '.reading-content img',
    '.reader-area img',
    '.chapter-content img',
    '.content-comic img',
    '#image-loading img',
    '.comic-area img',
    '.chapter-images img',
    '.img-loading img',
    '[class*="reader"] img',
    '[id*="reader"] img',
    '[id*="chapter"] img',
    '[class*="chapter-img"] img',
  ].join(', ')).each((_, el) => extractFromImg($(el)));

  $('noscript').each((_, el) => {
    const html = $(el).html() || '';
    const $inner = cheerio.load(html);
    $inner('img').each((__, img) => {
      const src = $inner(img).attr('src') || $inner(img).attr('data-src') || '';
      addPage(src, '', null, null);
    });
  });

  $('[id*="reader"] *, [class*="reader"] *, #readerarea *').each((_, el) => {
    const style = $(el).attr('style') || '';
    const match = style.match(/url\(['"]?(https?[^'")\s]+)['"]?\)/i);
    if (match && match[1]) addPage(match[1], '', null, null);
  });

  if (pages.length === 0) {
    $('script').each((_, el) => {
      const code = $(el).html() || '';
      const urlMatches = code.match(/https?:\/\/[^\s"'<>\\]+\.(jpg|jpeg|png|webp|gif)(\?[^\s"'<>\\]*)?/gi);
      if (urlMatches) urlMatches.forEach(u => addPage(u.replace(/['"\\,;\s]+$/, ''), '', null, null));
    });
  }

  if (pages.length === 0) {
    $('img').each((_, el) => {
      const $img = $(el);
      const src =
        $img.attr('data-src') || $img.attr('data-lazy-src') ||
        $img.attr('data-original') || $img.attr('data-cfsrc') || $img.attr('src') || '';
      const w = parseInt($img.attr('width') || '0');
      const h = parseInt($img.attr('height') || '0');
      const likelyPage =
        /\/(wp-content|uploads|manga|komik|chapter|read)\//i.test(src) ||
        w > 300 || h > 300;
      if (likelyPage) extractFromImg($img);
    });
  }

  return {
    endpoint: 'stream',
    chapterSlug,
    chapterTitle,
    mangaTitle,
    mangaLink,
    navigation: {
      prev: prevChapter,
      next: nextChapter,
    },
    totalPages: pages.length,
    pages,
  };
}

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];

  if (!command) {
    console.log(JSON.stringify({
      error: 'Usage: node index.js <command> [args]',
      commands: {
        search: 'node index.js search "Nano Machine"',
        daftar: 'node index.js daftar [page]',
        update: 'node index.js update [page]',
        detail: 'node index.js detail "the-great-ruler"',
        stream: 'node index.js stream "the-great-ruler-chapter-304"',
      }
    }, null, 2));
    process.exit(1);
  }

  try {
    let result;

    switch (command) {
      case 'search':
        if (!args[1]) throw new Error('Query required');
        result = await search(args[1]);
        break;

      case 'daftar':
        result = await daftarManga(parseInt(args[1]) || 1);
        break;

      case 'update':
        result = await komikTerbaru(parseInt(args[1]) || 1);
        break;

      case 'detail':
        if (!args[1]) throw new Error('Slug required');
        result = await detailKomik(args[1]);
        break;

      case 'stream':
        if (!args[1]) throw new Error('Chapter slug required');
        result = await streamChapter(args[1]);
        break;

      default:
        throw new Error(`Unknown command: ${command}`);
    }

    console.log(JSON.stringify(result, null, 2));

  } catch (err) {
    console.error(JSON.stringify({ error: err.message }, null, 2));
    process.exit(1);
  }
}

if(require.main===module)main();
module.exports={search,daftarManga,komikTerbaru,detailKomik,streamChapter};
