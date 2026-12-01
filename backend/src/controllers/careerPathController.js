import mongoose from 'mongoose';
import { CareerPathAssessment } from '../models/CareerPathAssessment.js';
import { generateCareerPathGuidance, validateAndScoreAnswers } from '../services/careerPathAssessment.js';

export async function createCareerPath(req, res, next) {
  try {
    const calculated = validateAndScoreAnswers(req.body?.answers);
    if (!calculated) {
      return res.status(400).json({ success: false, message: 'Answer all 12 questions before saving your career map.' });
    }
    const generated = await generateCareerPathGuidance(calculated.priorities, calculated.scores);
    if (!req.user) {
      return res.json({ success: true, assessment: { ...calculated, ...generated } });
    }
    const assessment = await CareerPathAssessment.create({
      userId: req.user._id,
      answers: req.body.answers,
      ...calculated,
      ...generated,
      title: typeof req.body.title === 'string' ? req.body.title.trim().slice(0, 80) || 'My career map' : 'My career map',
    });
    return res.status(201).json({ success: true, assessment });
  } catch (error) {
    return next(error);
  }
}

export async function listCareerPaths(req, res, next) {
  try {
    const assessments = await CareerPathAssessment.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(50).lean();
    return res.json({ success: true, assessments });
  } catch (error) {
    return next(error);
  }
}

export async function getCareerPath(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ success: false, message: 'Career map not found.' });
    const assessment = await CareerPathAssessment.findOne({ _id: req.params.id, userId: req.user._id }).lean();
    if (!assessment) return res.status(404).json({ success: false, message: 'Career map not found.' });
    return res.json({ success: true, assessment });
  } catch (error) {
    return next(error);
  }
}

export async function updateCareerPath(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ success: false, message: 'Career map not found.' });
    const update = {};
    if (typeof req.body?.title === 'string') update.title = req.body.title.trim().slice(0, 80);
    if (typeof req.body?.reflection === 'string') update.reflection = req.body.reflection.trim().slice(0, 1000);
    if (!Object.keys(update).length) return res.status(400).json({ success: false, message: 'Provide a title or reflection to update.' });
    const assessment = await CareerPathAssessment.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: update },
      { new: true, runValidators: true },
    );
    if (!assessment) return res.status(404).json({ success: false, message: 'Career map not found.' });
    return res.json({ success: true, assessment });
  } catch (error) {
    return next(error);
  }
}

export async function deleteCareerPath(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ success: false, message: 'Career map not found.' });
    const assessment = await CareerPathAssessment.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!assessment) return res.status(404).json({ success: false, message: 'Career map not found.' });
    return res.json({ success: true, message: 'Career map deleted.' });
  } catch (error) {
    return next(error);
  }
}
