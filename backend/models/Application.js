import mongoose from 'mongoose';

const ApplicationSchema = new mongoose.Schema({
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
    enum: ['Pending', 'Accepted', 'Rejected'],
    default: 'Pending',
  },
  coverLetter: String,
  appliedAt: {
    type: Date,
    default: Date.now,
  },
  respondedAt: Date,
  feedback: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Unique constraint on project + student
ApplicationSchema.index({ project_id: 1, student_id: 1 }, { unique: true });
ApplicationSchema.index({ student_id: 1 });
ApplicationSchema.index({ status: 1 });

export default mongoose.model('Application', ApplicationSchema);
