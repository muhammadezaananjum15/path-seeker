import mongoose from 'mongoose';

const recommendedCareerSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  fitReason: { type: String, required: true, trim: true, maxlength: 400 },
  salaryRange: { type: String, trim: true, maxlength: 80 },
  demandLevel: { type: String, trim: true, maxlength: 40 },
  keySkills: [{ type: String, trim: true, maxlength: 60 }],
  firstProject: { type: String, trim: true, maxlength: 300 },
}, { _id: false });

const roadmapStepSchema = new mongoose.Schema({
  phase: { type: String, required: true, trim: true, maxlength: 40 },
  focus: { type: String, required: true, trim: true, maxlength: 120 },
  action: { type: String, required: true, trim: true, maxlength: 400 },
}, { _id: false });

const recommendedResourceSchema = new mongoose.Schema({
  resourceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Resource', required: true },
  title: { type: String, required: true, trim: true, maxlength: 180 },
  category: { type: String, trim: true, maxlength: 100 },
  heading: { type: String, trim: true, maxlength: 180 },
  excerpt: { type: String, trim: true, maxlength: 420 },
  difficulty: { type: String, trim: true, maxlength: 40 },
  skills: [{ type: String, trim: true, maxlength: 100 }],
  careers: [{ type: String, trim: true, maxlength: 100 }],
}, { _id: false });

const careerPathAssessmentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  answers: { type: [Number], required: true, validate: (answers) => answers.length === 12 },
  scores: {
    handsOn: { type: Number, required: true, min: 0, max: 100 },
    research: { type: Number, required: true, min: 0, max: 100 },
    creative: { type: Number, required: true, min: 0, max: 100 },
    people: { type: Number, required: true, min: 0, max: 100 },
    enterprise: { type: Number, required: true, min: 0, max: 100 },
    systems: { type: Number, required: true, min: 0, max: 100 },
  },
  priorities: [{ type: String, enum: ['handsOn', 'research', 'creative', 'people', 'enterprise', 'systems'] }],
  guidance: { type: String, required: true, maxlength: 2400 },
  guidanceProvider: { type: String, enum: ['gemini', 'agent-platform', 'claude', 'rules'], default: 'rules' },
  recommendedCareers: { type: [recommendedCareerSchema], default: [] },
  roadmap: { type: [roadmapStepSchema], default: [] },
  resourceRecommendations: { type: [recommendedResourceSchema], default: [] },
  title: { type: String, trim: true, maxlength: 80, default: 'My career map' },
  reflection: { type: String, trim: true, maxlength: 1000, default: '' },
}, { timestamps: true, minimize: false });

careerPathAssessmentSchema.index({ userId: 1, createdAt: -1 });

export const CareerPathAssessment = mongoose.model('CareerPathAssessment', careerPathAssessmentSchema);
