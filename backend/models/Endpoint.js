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
    // Request Configuration
    requestConfig: {
      headers: [{
        name: { type: String, required: true },
        value: { type: String, required: true },
        enabled: { type: Boolean, default: true },
      }],
      queryParams: [{
        name: { type: String, required: true },
        value: { type: String, required: true },
        enabled: { type: Boolean, default: true },
      }],
      pathParams: [{
        name: { type: String, required: true },
        value: { type: String, required: true },
        enabled: { type: Boolean, default: true },
      }],
      cookies: [{
        name: { type: String, required: true },
        value: { type: String, required: true },
        enabled: { type: Boolean, default: true },
      }],
      body: {
        type: {
          type: String,
          enum: ['none', 'json', 'form-data', 'x-www-form-urlencoded', 'raw'],
          default: 'none',
        },
        content: { type: String, default: '' },
        contentType: { type: String, default: 'application/json' },
      },
      timeout: {
        type: Number,
        default: 30000,
        min: 1000,
        max: 300000,
      },
      authentication: {
        type: {
          type: String,
          enum: ['none', 'api-key', 'bearer', 'basic'],
          default: 'none',
        },
        apiKey: {
          name: { type: String, default: 'X-API-Key' },
          value: { type: String, default: '' },
          location: { type: String, enum: ['header', 'query'], default: 'header' },
        },
        bearer: {
          token: { type: String, default: '' },
        },
        basic: {
          username: { type: String, default: '' },
          password: { type: String, default: '' },
        },
      },
    },
    // Monitoring configuration
    monitoringConfig: {
      enabled: {
        type: Boolean,
        default: false,
        index: true,
      },
      // Interval in seconds: 60, 300, 900, 1800, 3600
      interval: {
        type: Number,
        default: 300,
        enum: [60, 300, 900, 1800, 3600],
      },
      timeout: {
        type: Number,
        default: 30000,
        min: 1000,
        max: 300000,
      },
      retryCount: {
        type: Number,
        default: 0,
        min: 0,
        max: 5,
      },
      retryDelay: {
        type: Number,
        default: 1000,
        min: 0,
        max: 60000,
      },
      expectedStatusCodes: {
        type: [Number],
        default: [200],
      },
      followRedirects: {
        type: Boolean,
        default: true,
      },
    },
    // Lightweight status summary for fast dashboard/list loads
    monitoringStatus: {
      currentStatus: {
        type: String,
        enum: ['unknown', 'up', 'down'],
        default: 'unknown',
      },
      lastCheckedAt: {
        type: Date,
        default: null,
      },
      lastResponseTime: {
        type: Number,
        default: null,
      },
      lastSuccessAt: {
        type: Date,
        default: null,
      },
      lastFailureAt: {
        type: Date,
        default: null,
      },
      consecutiveFailures: {
        type: Number,
        default: 0,
      },
      consecutiveSuccesses: {
        type: Number,
        default: 0,
      },
      nextCheckAt: {
        type: Date,
        default: null,
        index: true,
      },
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
// Scheduler: find due enabled endpoints efficiently
endpointSchema.index({ 'monitoringConfig.enabled': 1, 'monitoringStatus.nextCheckAt': 1 });

export { SUPPORTED_METHODS };
const Endpoint = mongoose.model('Endpoint', endpointSchema);
export default Endpoint;
