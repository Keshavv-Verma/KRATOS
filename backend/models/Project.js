import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Owner is required'],
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      minlength: [2, 'Project name must be at least 2 characters'],
      maxlength: [100, 'Project name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    baseUrl: {
      type: String,
      required: [true, 'Base URL is required'],
      trim: true,
      validate: {
        validator: function (v) {
          try {
            new URL(v);
            return true;
          } catch (e) {
            return false;
          }
        },
        message: 'Base URL must be a valid URL',
      },
    },
    // Future fields for endpoint discovery and monitoring
    endpoints: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Endpoint',
    }],
    monitoringEnabled: {
      type: Boolean,
      default: false,
    },
    lastMonitoredAt: {
      type: Date,
      default: null,
    },
    // Project-level variables for endpoint configuration
    variables: [{
      name: {
        type: String,
        required: true,
        trim: true,
      },
      value: {
        type: String,
        required: true,
      },
      description: {
        type: String,
        trim: true,
        default: '',
      },
    }],
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries by owner
projectSchema.index({ owner: 1, createdAt: -1 });
// Prevent duplicate project names per user
projectSchema.index({ owner: 1, name: 1 }, { unique: true });

const Project = mongoose.model('Project', projectSchema);

export default Project;
