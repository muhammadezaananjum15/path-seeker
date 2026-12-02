import express from 'express';
import rateLimit from 'express-rate-limit';
import axios from 'axios';
import { getCache, setCache } from '../utils/cache.js';

const router = express.Router();

// Bound provider usage because these public endpoints can trigger paid searches.
const searchLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message: 'Too many searches. Try again later.' },
});

function readQuery(req) {
  const value = req.query.query ?? req.body?.query;
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, 160);
}

function invalidQuery(res, query) {
  if (query.length >= 2) return false;
  res.status(400).json({ success: false, message: 'Enter at least two characters to search.' });
  return true;
}

router.get('/google', searchLimit, async (req, res) => {
  const query = readQuery(req);
  if (invalidQuery(res, query)) return;

  const key = process.env.GOOGLE_SEARCH_API_KEY?.trim();
  const cx = process.env.GOOGLE_SEARCH_CX?.trim();
  if (!key || !cx || key.includes('your_')) {
    return res.status(503).json({ success: false, source: 'unavailable', results: [], message: 'Search is not configured right now.' });
  }

  const cacheKey = `google_custom_search_${query.toLowerCase()}`;
  const cached = getCache(cacheKey);
  if (cached) return res.json({ success: true, source: 'cache', results: cached });

  try {
    const response = await axios.get('https://www.googleapis.com/customsearch/v1', {
      params: { key, cx, q: query, num: 8 },
      timeout: 6000,
    });
    const results = (response.data?.items || []).map((item) => ({
      title: item.title,
      url: item.link,
      snippet: item.snippet || '',
      source: item.displayLink || 'Google Search',
    }));
    setCache(cacheKey, results, 1800);
    return res.json({ success: true, source: 'google', results });
  } catch {
    return res.status(502).json({ success: false, source: 'unavailable', results: [], message: 'Search is temporarily unavailable.' });
  }
});

async function tavilyHandler(req, res) {
  const query = readQuery(req);
  if (invalidQuery(res, query)) return;

  const apiKey = process.env.TAVILY_API_KEY?.trim();
  if (!apiKey || apiKey.includes('your_') || apiKey.includes('xxx')) {
    return res.status(503).json({ success: false, source: 'unavailable', data: { results: [] }, message: 'Search is not configured right now.' });
  }

  const cacheKey = `tavily_${query.toLowerCase()}`;
  const cached = getCache(cacheKey);
  if (cached) return res.json({ success: true, source: 'cache', data: cached });

  try {
    const response = await axios.post('https://api.tavily.com/search', {
      api_key: apiKey,
      query,
      search_depth: 'basic',
      include_answer: true,
      include_images: false,
      max_results: 8,
    }, { timeout: 8000 });

    const results = (response.data?.results || []).map((item) => ({
      title: item.title,
      url: item.url,
      snippet: item.content || '',
      publishedDate: item.published_date || null,
      score: item.score,
      source: (() => {
        try { return new URL(item.url).hostname.replace(/^www\./, ''); } catch { return 'Web'; }
      })(),
    }));
    const data = { results, answer: response.data?.answer || '' };
    setCache(cacheKey, data, 1800);
    return res.json({ success: true, source: 'tavily', data });
  } catch {
    return res.status(502).json({ success: false, source: 'unavailable', data: { results: [] }, message: 'Search is temporarily unavailable.' });
  }
}

router.get('/tavily', searchLimit, tavilyHandler);
router.post('/tavily', searchLimit, tavilyHandler);

export default router;
