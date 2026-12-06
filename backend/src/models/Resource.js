import mongoose from 'mongoose';

const resourceSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 180 },
  resourceKind: { type: String, enum: ['document', 'repository', 'certification', 'course', 'documentation'], default: 'document', index: true },
  category: { type: String, required: true, trim: true, index: true },
  description: { type: String, required: true, trim: true, maxlength: 600 },
  fileUrl: { type: String, default: '' },
  fileType: { type: String, enum: ['PDF', 'DOCX', 'ZIP', 'Video', 'Link'], default: 'PDF' },
  fileSize: { type: String, default: '' },
  tags: { type: [String], default: [] },
  skills: { type: [String], default: [] },
  careers: { type: [String], default: [] },
  difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced', 'Mixed', 'Unspecified'], default: 'Unspecified' },
  provider: { type: String, default: 'PathSeeker resource library' },
  primaryLanguage: { type: String, default: '' },
  technologies: { type: [String], default: [] },
  useCases: { type: [String], default: [] },
  officialUrl: { type: String, default: '' },
  credentialType: { type: String, default: '' },
  costNotes: { type: String, default: '' },
  prerequisites: { type: String, default: '' },
  verifiedAt: { type: Date, default: undefined },
  extractedContent: { type: String, default: '', select: false },
  sourceHash: { type: String, default: undefined, unique: true, sparse: true, select: false },
  sourceStorageKey: { type: String, default: undefined, select: false },
  sourceAttribution: { type: String, default: '', select: false },
  pageCount: { type: Number, default: 0 },
  indexedAt: { type: Date, default: undefined },
  downloadCount: { type: Number, default: 0 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true, minimize: false });

resourceSchema.index({ title: 'text', description: 'text', tags: 'text', skills: 'text', careers: 'text' });
resourceSchema.index({ downloadCount: -1 });
resourceSchema.index({ createdAt: -1 });

export const Resource = mongoose.model('Resource', resourceSchema);
