import mongoose from 'mongoose';

const ProjectProgressSchema = new mongoose.Schema({
  project_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true,
  },
  student_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  status: {
    type: String,
    enum: ['Not Started', 'In Progress', 'Completed', 'Submitted'],
    default: 'Not Started',
  },
  percentage: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  updates: [
    {
      message: String,
      timestamp: {
        type: Date,
        default: Date.now,
      },
    },
  ],
  lastUpdated: {
    type: Date,
    default: Date.now,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

ProjectProgressSchema.index({ project_id: 1, student_id: 1 });

export default mongoose.model('ProjectProgress', ProjectProgressSchema);
