import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { promisify } from 'node:util';
import fs from 'node:fs/promises';
import path from 'node:path';
import { Resource } from '../models/Resource.js';
import { ResourceChunk } from '../models/ResourceChunk.js';

const execFileAsync = promisify(execFile);
let embeddingUnavailable = false;
let embeddingWarningIssued = false;
const fallbackResourceDir = [path.join(process.cwd(), 'res'), path.join(process.cwd(), '..', 'res')].find(existsSync) || path.join(process.cwd(), 'res');
export const RESOURCE_DIR = path.resolve(process.env.PATHSEEKER_RESOURCE_DIR || fallbackResourceDir);
const PDFTOTEXT = process.env.PDFTOTEXT_PATH || 'pdftotext';

const catalog = [
  { match: '10-Skills-for-2027', title: 'Technology and human skills for 2027', category: 'Career Skills', tags: ['AI', 'career skills', 'communication'], skills: ['AI literacy', 'communication', 'adaptability'], careers: ['AI Engineer', 'Technology Professional'], difficulty: 'Beginner' },
  { match: '10-Things-To-Do-After-Vibe', title: 'From AI assisted prototype to secure application', category: 'Software Engineering', tags: ['application security', 'AI development', 'deployment'], skills: ['application security', 'testing', 'deployment'], careers: ['Software Engineer', 'Application Security Engineer'], difficulty: 'Intermediate' },
  { match: '3-AI-Certifications', title: 'AI certification and learning roadmap', category: 'AI Learning', tags: ['AI', 'certifications', 'machine learning'], skills: ['AI development', 'machine learning'], careers: ['AI Engineer', 'Machine Learning Engineer'], difficulty: 'Mixed' },
  { match: 'GitHub_4_Trending_Repos', title: 'Open source projects for learning and building', category: 'Open Source Projects', tags: ['GitHub', 'open source', 'projects'], skills: ['software development', 'AI', 'open source'], careers: ['Software Engineer', 'AI Engineer'], difficulty: 'Mixed' },
  { match: 'MERN_ya_Python', title: 'MERN and Python multi stack roadmap', category: 'Software Engineering', tags: ['MERN', 'Python', 'web development', 'roadmap'], skills: ['JavaScript', 'Python', 'web development'], careers: ['Full Stack Developer', 'Python Developer'], difficulty: 'Mixed' },
  { match: 'Muse-Glimmer', title: 'Muse Glimmer setup and workflow guide', category: 'AI Tools', tags: ['AI tools', 'workflow', 'setup'], skills: ['AI tools', 'workflow automation'], careers: ['AI Engineer', 'Automation Engineer'], difficulty: 'Beginner' },
  { match: 'Paid-vs-Free-AI-Tools', title: 'A practical comparison of free and paid AI tools', category: 'AI Tools', tags: ['AI tools', 'generative AI', 'tool selection'], skills: ['generative AI', 'tool evaluation'], careers: ['AI Engineer', 'Product Manager'], difficulty: 'Beginner' },
  { match: 'Top_AI_Certificates', title: 'AI learning programs and credentials guide', category: 'AI Learning', tags: ['AI', 'credentials', 'learning'], skills: ['AI', 'machine learning'], careers: ['AI Engineer', 'Machine Learning Engineer'], difficulty: 'Mixed' },
  { match: 'Vibe_Coders_App_Security', title: 'Application security checklist for AI assisted development', category: 'Cybersecurity', tags: ['security', 'web development', 'AI'], skills: ['application security', 'threat modeling', 'testing'], careers: ['Security Engineer', 'Software Engineer'], difficulty: 'Intermediate' },
];

function chunkText(text) {
  const paragraphs = text.split(/\n\s*\n/).map((part) => part.replace(/[ \t]+/g, ' ').trim()).filter(Boolean);
  const chunks = [];
  let section = 'Document content';
  let buffer = '';
  const push = () => { if (buffer.trim()) chunks.push({ heading: section.slice(0, 180), text: buffer.trim().slice(0, 5000) }); buffer = ''; };
  const splitLongParagraph = (paragraph) => {
    const words = paragraph.split(/\s+/);
    const parts = [];
    let part = '';
    for (const word of words) {
      if (part && part.length + word.length + 1 > 2600) { parts.push(part); part = ''; }
      part += `${part ? ' ' : ''}${word}`;
    }
    if (part) parts.push(part);
    return parts;
  };
  for (const paragraph of paragraphs) {
    const line = paragraph.replace(/\s+/g, ' ').trim();
    const isHeading = line.length <= 100 && (line === line.toUpperCase() || /^\d+(?:\.\d+)*[.)]?\s+\S/.test(line)) && !/[.!?]$/.test(line);
    if (isHeading && line.length > 2) { push(); section = line; continue; }
    for (const part of splitLongParagraph(line)) {
      if (buffer.length + part.length > 3000) push();
      buffer += `${buffer ? '\n\n' : ''}${part}`;
    }
  }
  push();
  return chunks;
}

async function embed(text, taskType = 'RETRIEVAL_DOCUMENT') {
  const key = process.env.GEMINI_API_KEY;
  if (!key || embeddingUnavailable) return undefined;
  try {
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent', {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ model: 'models/gemini-embedding-001', content: { parts: [{ text: text.slice(0, 8000) }] }, taskType, outputDimensionality: 768 }),
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) {
      embeddingUnavailable = true;
      if (!embeddingWarningIssued) console.warn(`[Resource embeddings] Gemini returned HTTP ${response.status}; using keyword retrieval for this process.`);
      embeddingWarningIssued = true;
      return undefined;
    }
    const payload = await response.json();
    return Array.isArray(payload.embedding?.values) ? payload.embedding.values : undefined;
  } catch {
    embeddingUnavailable = true;
    if (!embeddingWarningIssued) console.warn('[Resource embeddings] Gemini could not be reached; using keyword retrieval for this process.');
    embeddingWarningIssued = true;
    return undefined;
  }
}

export async function extractPdfText(pdfPath) {
  const { stdout } = await execFileAsync(PDFTOTEXT, ['-layout', '-enc', 'UTF-8', pdfPath, '-'], { maxBuffer: 32 * 1024 * 1024, windowsHide: true });
  return stdout.replace(/\f/g, '\n\n').replace(/\r/g, '').split('\n').map((line) => line.replace(/[ \t]+$/g, '')).join('\n').trim();
}

export async function ingestPdf(pdfPath, { force = false } = {}) {
  const absolutePath = path.resolve(pdfPath);
  if (!absolutePath.toLowerCase().endsWith('.pdf')) throw new Error('Only PDF files can be ingested.');
  const relative = path.relative(RESOURCE_DIR, absolutePath);
  if (relative.startsWith('..') || path.isAbsolute(relative)) throw new Error('Resource PDFs must be inside the configured resource directory.');
  const stats = await fs.stat(absolutePath);
  const file = await fs.readFile(absolutePath);
  const sourceHash = createHash('sha256').update(file).digest('hex');
  const existing = await Resource.findOne({ sourceHash }).select('+sourceHash').lean();
  if (existing && !force && existing.indexedAt) return { id: String(existing._id), title: existing.title, skipped: true, chunks: await ResourceChunk.countDocuments({ resourceId: existing._id }) };

  let extractedContent = '';
  let extractionWarning = '';
  try {
    extractedContent = await extractPdfText(absolutePath);
  } catch (error) {
    extractionWarning = error.message;
  }
  const metadata = catalog.find((item) => path.basename(absolutePath).startsWith(item.match)) || { title: 'Learning resource', category: 'Learning Resources', tags: [], skills: [], careers: [], difficulty: 'Unspecified' };
  const chunks = chunkText(extractedContent);
  const resource = await Resource.findOneAndUpdate({ sourceHash }, {
    $set: {
      title: metadata.title, category: metadata.category,
      description: `A source document covering ${metadata.tags.slice(0, 3).join(', ') || 'career and technology topics'}. ${extractedContent.length >= 80 ? 'Open the resource to read its full extracted content.' : 'Open the original PDF to read the complete document.'}`,
      fileType: 'PDF', fileUrl: '', fileSize: `${(stats.size / (1024 * 1024)).toFixed(2)} MB`,
      tags: metadata.tags, skills: metadata.skills, careers: metadata.careers, difficulty: metadata.difficulty,
      provider: 'Supplied learning material', extractedContent,
      sourceStorageKey: path.relative(process.cwd(), absolutePath).split(path.sep).join('/'),
      sourceAttribution: path.basename(absolutePath), pageCount: (file.toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length,
      indexedAt: new Date(),
    },
    $setOnInsert: { downloadCount: 0 },
  }, { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }).select('+sourceHash +sourceStorageKey +sourceAttribution');

  await ResourceChunk.deleteMany({ resourceId: resource._id });
  if (extractedContent.length < 80) {
    return {
      id: String(resource._id),
      title: resource.title,
      skipped: false,
      chunks: 0,
      embeddedChunks: 0,
      warning: extractionWarning || 'No useful text was extracted; the original PDF is still available.',
    };
  }
  const records = [];
  for (let ordinal = 0; ordinal < chunks.length; ordinal += 1) {
    const chunk = chunks[ordinal];
    const embedding = await embed(`${metadata.title}\n${chunk.heading}\n${chunk.text}`);
    records.push({ resourceId: resource._id, sourceHash, ordinal, heading: chunk.heading, text: chunk.text, ...(embedding ? { embedding } : {}) });
  }
  if (records.length) await ResourceChunk.insertMany(records, { ordered: true });
  return { id: String(resource._id), title: resource.title, skipped: false, chunks: records.length, embeddedChunks: records.filter((record) => record.embedding).length };
}

export async function ingestResourceDirectory({ force = false } = {}) {
  const found = [];
  const walk = async (directory) => {
    for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
      const fullPath = path.join(directory, entry.name);
      if (entry.isDirectory()) await walk(fullPath);
      else if (entry.isFile() && entry.name.toLowerCase().endsWith('.pdf')) found.push(fullPath);
    }
  };
  await walk(RESOURCE_DIR);
  const results = [];
  for (const pdf of found) {
    try { results.push(await ingestPdf(pdf, { force })); }
    catch (error) { results.push({ title: path.basename(pdf), error: error.message }); }
  }
  return results;
}

export async function ingestStoredResource(resource) {
  if (!resource?.sourceStorageKey) throw new Error('The original PDF is not available for reprocessing.');
  return ingestPdf(path.resolve(process.cwd(), resource.sourceStorageKey), { force: true });
}

export async function embedQuery(text) { return embed(text, 'RETRIEVAL_QUERY'); }

function termsOf(value) {
  return [...new Set(String(value).toLowerCase().match(/[a-z0-9+#.-]{3,}/g) || [])].filter((term) => !['the', 'and', 'with', 'from', 'your', 'this', 'that', 'into'].includes(term));
}

export async function retrieveResourceChunks(query, priorities = [], limit = 8) {
  let vector = await embedQuery(query);
  if (vector?.length) {
    try {
      const matches = await ResourceChunk.aggregate([
        { $vectorSearch: { index: process.env.PATHSEEKER_VECTOR_INDEX || 'pathseeker_resource_chunks_vector', path: 'embedding', queryVector: vector, numCandidates: 150, limit } },
        { $project: { resourceId: 1, ordinal: 1, heading: 1, text: 1, score: { $meta: 'vectorSearchScore' } } },
      ]);
      if (matches.length) return matches;
    } catch { /* Local MongoDB or Atlas without a vector index uses lexical retrieval. */ }
  }

  const terms = termsOf(`${query} ${priorities.join(' ')}`);
  const candidates = await ResourceChunk.find({}).select('resourceId ordinal heading text').limit(800).lean();
  return candidates.map((chunk) => {
    const haystack = `${chunk.heading} ${chunk.text}`.toLowerCase();
    const score = terms.reduce((sum, term) => sum + (haystack.includes(term) ? (chunk.heading.toLowerCase().includes(term) ? 3 : 1) : 0), 0);
    return { ...chunk, score };
  }).filter((chunk) => chunk.score > 0).sort((a, b) => b.score - a.score).slice(0, limit);
}

