import mongoose from 'mongoose';

const resourceChunkSchema = new mongoose.Schema({
  resourceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Resource', required: true },
  ordinal: { type: Number, required: true },
  heading: { type: String, trim: true, maxlength: 180, default: '' },
  text: { type: String, required: true, maxlength: 5000 },
  embedding: { type: [Number], default: undefined, select: false },
  sourceHash: { type: String, required: true, index: true },
}, { timestamps: true });

resourceChunkSchema.index({ resourceId: 1, ordinal: 1 }, { unique: true });
resourceChunkSchema.index({ text: 'text', heading: 'text' });

export const ResourceChunk = mongoose.model('ResourceChunk', resourceChunkSchema);
