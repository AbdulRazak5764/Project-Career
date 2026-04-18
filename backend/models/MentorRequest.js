import mongoose from 'mongoose';

const MentorRequestSchema = new mongoose.Schema({
  student_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  mentor_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  status: {
    type: String,
    enum: ['Pending', 'Accepted', 'Rejected'],
    default: 'Pending',
  },
  message: String,
  requestedAt: {
    type: Date,
    default: Date.now,
  },
  respondedAt: Date,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

MentorRequestSchema.index({ mentor_id: 1, status: 1 });
MentorRequestSchema.index({ student_id: 1 });

export default mongoose.model('MentorRequest', MentorRequestSchema);
