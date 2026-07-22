import mongoose from 'mongoose';

const monitoringResultSchema = new mongoose.Schema(
  {
    endpointId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Endpoint',
      required: [true, 'Endpoint ID is required'],
      index: true,
    },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Project ID is required'],
      index: true,
    },
    timestamp: {
      type: Date,
      required: true,
      default: Date.now,
      index: true,
    },
    statusCode: {
      type: Number,
      default: 0,
    },
    success: {
      type: Boolean,
      required: true,
      index: true,
    },
    responseTime: {
      type: Number,
      default: 0,
    },
    errorMessage: {
      type: String,
      default: null,
    },
    responseSize: {
      type: Number,
      default: 0,
    },
    attemptNumber: {
      type: Number,
      default: 1,
      min: 1,
    },
  },
  {
    timestamps: false,
  }
);

// Efficient history queries: endpoint + newest first
monitoringResultSchema.index({ endpointId: 1, timestamp: -1 });
// TTL-friendly compound for project-level cleanup later
monitoringResultSchema.index({ projectId: 1, timestamp: -1 });

const MonitoringResult = mongoose.model('MonitoringResult', monitoringResultSchema);
export default MonitoringResult;
