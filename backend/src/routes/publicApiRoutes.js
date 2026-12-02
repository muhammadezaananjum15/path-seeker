import express from 'express';
import { getCareerVideos, getHotTopicBlogs, getTrendingGithubRepos } from '../services/discoveryService.js';

const router = express.Router();

// Discovery endpoints powered by .env API keys (Tavily, Google Search, YouTube, GitHub)
router.get('/hot-blogs', async (req, res) => {
  const topic = typeof req.query.topic === 'string' ? req.query.topic : 'all';
  res.json(await getHotTopicBlogs(topic));
});

router.get('/trending-repos', async (req, res) => {
  const topic = typeof req.query.topic === 'string' ? req.query.topic : 'all';
  res.json(await getTrendingGithubRepos(topic));
});

router.get('/career-videos', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q : '';
  const category = typeof req.query.category === 'string' ? req.query.category : 'All';
  res.json(await getCareerVideos(q, category));
});

export default router;
