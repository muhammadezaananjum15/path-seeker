import mongoose from 'mongoose';

const serviceKeySchema = new mongoose.Schema({
  service: {
    type: String,
    required: true,
    unique: true,
    enum: [
      'GEMINI_API_KEY',
      'GOOGLE_AGENT_PLATFORM_API_KEY',
      'ANTHROPIC_API_KEY',
      'YOUTUBE_API_KEY',
      'GOOGLE_SEARCH_API_KEY',
      'TAVILY_API_KEY',
      'SERPAPI_KEY',
    ],
  },
  encryptedValue: { type: String, required: true },
  maskedPreview: { type: String, required: true },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

export const ServiceKey = mongoose.model('ServiceKey', serviceKeySchema);
