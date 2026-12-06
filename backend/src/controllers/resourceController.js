import mongoose from 'mongoose';
import fs from 'node:fs';
import path from 'node:path';
import { Resource } from '../models/Resource.js';
import { ResourceChunk } from '../models/ResourceChunk.js';
import { ingestResourceDirectory, ingestStoredResource, RESOURCE_DIR, retrieveResourceChunks } from '../services/resourceIngestion.js';

export async function getResources(req, res, next) {
  try {
    const page = Math.max(1, Math.min(10000, Number.parseInt(req.query.page, 10) || 1));
    const limit = Math.max(1, Math.min(100, Number.parseInt(req.query.limit, 10) || 20));
    const filter = {};
    if (typeof req.query.kind === 'string') {
      const requestedKinds = req.query.kind.split(',').filter((kind) => ['document', 'repository', 'certification', 'course', 'documentation'].includes(kind));
      if (requestedKinds.length === 1) filter.resourceKind = requestedKinds[0];
      else if (requestedKinds.length > 1) filter.resourceKind = { $in: requestedKinds };
    }
    if (typeof req.query.career === 'string' && req.query.career.trim()) filter.careers = new RegExp(req.query.career.trim().slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    if (typeof req.query.category === 'string' && !['All', 'All Categories'].includes(req.query.category)) filter.category = req.query.category;
    if (typeof req.query.type === 'string' && !['All', 'All Types'].includes(req.query.type)) filter.fileType = req.query.type.toUpperCase();
    if (typeof req.query.search === 'string' && req.query.search.trim()) {
      const phrase = req.query.search.trim().slice(0, 120);
      const expression = new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      const matches = await ResourceChunk.find({ $or: [{ text: expression }, { heading: expression }] }).distinct('resourceId');
      filter.$or = [{ title: expression }, { description: expression }, { tags: expression }, { skills: expression }, { careers: expression }, { provider: expression }, { primaryLanguage: expression }, { technologies: expression }, { useCases: expression }, { _id: { $in: matches } }];
    }
    const [resources, total, categories] = await Promise.all([
      Resource.find(filter).select('-extractedContent -sourceHash -sourceStorageKey -sourceAttribution').sort({ indexedAt: -1, createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Resource.countDocuments(filter), Resource.distinct('category'),
    ]);
    return res.json({ success: true, resources, pagination: { page, limit, total, pages: Math.ceil(total / limit) }, categories: categories.sort() });
  } catch (error) { return next(error); }
}

export async function getResource(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ success: false, message: 'Resource not found.' });
    const resource = await Resource.findById(req.params.id).select('+extractedContent').lean();
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found.' });
    const chunks = await ResourceChunk.find({ resourceId: resource._id }).select('ordinal heading text').sort({ ordinal: 1 }).lean();
    delete resource.sourceHash; delete resource.sourceStorageKey; delete resource.sourceAttribution;
    return res.json({ success: true, resource, sections: chunks });
  } catch (error) { return next(error); }
}

export async function searchResources(req, res, next) {
  try {
    const query = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 400) : '';
    if (!query) return res.status(400).json({ success: false, message: 'Enter a search query.' });
    const chunks = await retrieveResourceChunks(query, [], Math.max(1, Math.min(20, Number.parseInt(req.query.limit, 10) || 8)));
    const resourceIds = [...new Set(chunks.map((chunk) => String(chunk.resourceId)))];
    const resources = await Resource.find({ _id: { $in: resourceIds } }).select('-extractedContent -sourceHash -sourceStorageKey -sourceAttribution').lean();
    const byId = new Map(resources.map((resource) => [String(resource._id), resource]));
    return res.json({ success: true, results: chunks.map((chunk) => ({ ...chunk, resource: byId.get(String(chunk.resourceId)) })).filter((chunk) => chunk.resource) });
  } catch (error) { return next(error); }
}

export async function downloadResource(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ success: false, message: 'Resource not found.' });
    const resource = await Resource.findByIdAndUpdate(req.params.id, { $inc: { downloadCount: 1 } }, { new: true }).select('+sourceStorageKey');
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found.' });
    if (!resource.sourceStorageKey) return res.status(404).json({ success: false, message: 'The source document is not available.' });
    const filePath = path.resolve(process.cwd(), resource.sourceStorageKey);
    const root = RESOURCE_DIR;
    if (!filePath.startsWith(`${root}${path.sep}`) || !fs.existsSync(filePath)) return res.status(404).json({ success: false, message: 'The source document is not available.' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="pathseeker-resource-${resource._id}.pdf"`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return fs.createReadStream(filePath).pipe(res);
  } catch (error) { return next(error); }
}

export async function ingestResources(_req, res, next) {
  try {
    const results = await ingestResourceDirectory({ force: true });
    return res.json({ success: true, results, processed: results.filter((item) => !item.error && !item.skipped).length, failed: results.filter((item) => item.error).length });
  } catch (error) { return next(error); }
}

export async function reprocessResource(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ success: false, message: 'Resource not found.' });
    const resource = await Resource.findById(req.params.id).select('+sourceStorageKey');
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found.' });
    const result = await ingestStoredResource(resource);
    return res.json({ success: true, result });
  } catch (error) { return next(error); }
}

export const createResource = async (req, res, next) => {
  try {
    const allowed = ['title', 'resourceKind', 'category', 'description', 'fileUrl', 'fileType', 'tags', 'skills', 'careers', 'difficulty', 'provider', 'primaryLanguage', 'technologies', 'useCases', 'officialUrl', 'credentialType', 'costNotes', 'prerequisites', 'verifiedAt'];
    const input = Object.fromEntries(Object.entries(req.body || {}).filter(([key]) => allowed.includes(key)));
    const resource = await Resource.create({ ...input, createdBy: req.user._id });
    return res.status(201).json({ success: true, resource });
  }
  catch (error) { return next(error); }
};

export const updateResource = async (req, res, next) => {
  try {
    const allowed = ['title', 'resourceKind', 'category', 'description', 'fileUrl', 'fileType', 'tags', 'skills', 'careers', 'difficulty', 'provider', 'primaryLanguage', 'technologies', 'useCases', 'officialUrl', 'credentialType', 'costNotes', 'prerequisites', 'verifiedAt'];
    const update = Object.fromEntries(Object.entries(req.body || {}).filter(([key]) => allowed.includes(key)));
    const resource = await Resource.findByIdAndUpdate(req.params.id, { $set: update }, { new: true, runValidators: true });
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found.' });
    return res.json({ success: true, resource });
  } catch (error) { return next(error); }
};

export const deleteResource = async (req, res, next) => {
  try {
    const resource = await Resource.findByIdAndDelete(req.params.id);
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found.' });
    await ResourceChunk.deleteMany({ resourceId: resource._id });
    return res.json({ success: true, message: 'Resource deleted.' });
  } catch (error) { return next(error); }
};
