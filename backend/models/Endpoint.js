import mongoose from 'mongoose';

const SUPPORTED_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS', 'TRACE'];

const endpointSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Project ID is required'],
      index: true,
    },
    method: {
      type: String,
      required: [true, 'HTTP method is required'],
      uppercase: true,
      enum: SUPPORTED_METHODS,
    },
    path: {
      type: String,
      required: [true, 'Path is required'],
      trim: true,
    },
    summary: {
      type: String,
      default: '',
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    operationId: {
      type: String,
      default: '',
      trim: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    parameters: {
      type: mongoose.Schema.Types.Mixed,
      default: [],
    },
    requestBody: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    responses: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    security: {
      type: mongoose.Schema.Types.Mixed,
      default: [],
    },
    deprecated: {
      type: Boolean,
      default: false,
    },
    // Legacy field — prefer importSource
    importType: {
      type: String,
      enum: ['swagger', 'custom'],
      default: 'custom',
    },
    importSource: {
      type: String,
      enum: ['swagger', 'json', 'postman', 'manual', 'custom'],
      default: 'json',
      index: true,
    },
    confidenceScore: {
      type: Number,
      default: 100,
      min: 0,
    },
    status: {
      type: String,
      enum: ['active', 'probable', 'ignored'],
      default: 'active',
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

endpointSchema.index({ projectId: 1, method: 1, path: 1 }, { unique: true });
endpointSchema.index({ projectId: 1, tags: 1 });
endpointSchema.index({ projectId: 1, operationId: 1 });
endpointSchema.index({ projectId: 1, status: 1 });

export { SUPPORTED_METHODS };
const Endpoint = mongoose.model('Endpoint', endpointSchema);
export default Endpoint;
