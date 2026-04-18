import mongoose from 'mongoose';

const ProjectSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  budget: {
    type: Number,
    required: true,
  },
  deadline: {
    type: Date,
    required: true,
  },
  skillsRequired: [String],
  company_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  status: {
    type: String,
    enum: ['Open', 'In Progress', 'Completed', 'Closed'],
    default: 'Open',
  },
  visibility: {
    type: String,
    enum: ['public', 'private'],
    default: 'public',
  },
  selectedStudent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  submissionUrl: String,
  submissionNotes: String,
  paymentStatus: {
    type: String,
    enum: ['Pending', 'Paid'],
    default: 'Pending',
  },
  applicationCount: {
    type: Number,
    default: 0,
  },
  postedDate: {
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

// Index for performance
ProjectSchema.index({ company_id: 1 });
ProjectSchema.index({ status: 1 });
ProjectSchema.index({ createdAt: -1 });

export default mongoose.model('Project', ProjectSchema);
