import express from 'express';
import User from '../models/User.js';
import MentorRequest from '../models/MentorRequest.js';
import Notification from '../models/Notification.js';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Get all mentors with pagination
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, expertise } = req.query;
    const skip = (page - 1) * limit;

    let query = { role: 'Mentor' };
    if (expertise) {
      query.expertise = { $in: expertise.split(',') };
    }

    const mentors = await User.find(query)
      .select('-passwordHash')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      data: mentors,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get mentors error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get mentors',
      error: error.message,
    });
  }
});

// Send mentor request (Student only)
router.post('/request', authMiddleware, roleMiddleware(['Student']), async (req, res) => {
  try {
    const { mentor_id, message } = req.body;

    if (!mentor_id) {
      return res.status(400).json({
        success: false,
        message: 'Mentor ID required',
      });
    }

    // Check if mentor exists
    const mentor = await User.findById(mentor_id);
    if (!mentor || mentor.role !== 'Mentor') {
      return res.status(404).json({
        success: false,
        message: 'Mentor not found',
      });
    }

    // Check if already requested
    const existingRequest = await MentorRequest.findOne({
      student_id: req.user.userId,
      mentor_id,
      status: 'Pending',
    });

    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: 'You have already sent a mentorship request to this mentor',
      });
    }

    const mentorRequest = new MentorRequest({
      student_id: req.user.userId,
      mentor_id,
      message,
    });

    await mentorRequest.save();

    // Create notification for mentor
    await Notification.create({
      user_id: mentor_id,
      type: 'Mentor',
      message: 'New mentorship request',
      relatedId: mentorRequest._id,
      actionUrl: `/mentor-requests/${mentorRequest._id}`,
    });

    const populatedRequest = await mentorRequest.populate([
      { path: 'student_id', select: 'name email avatar' },
      { path: 'mentor_id', select: 'name email avatar expertise' }
    ]);

    res.status(201).json({
      success: true,
      message: 'Mentor request sent successfully',
      data: populatedRequest,
    });
  } catch (error) {
    console.error('Send mentor request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send mentor request',
      error: error.message,
    });
  }
});

// Get mentor requests
router.get('/requests', authMiddleware, roleMiddleware(['Mentor']), async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const skip = (page - 1) * limit;

    let query = { mentor_id: req.user.userId };
    if (status) {
      query.status = status;
    }

    const requests = await MentorRequest.find(query)
      .populate('student_id', 'name email avatar bio')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await MentorRequest.countDocuments(query);

    res.json({
      success: true,
      data: requests,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get mentor requests error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get mentor requests',
      error: error.message,
    });
  }
});

// Get student's mentorship requests
router.get('/my-requests', authMiddleware, roleMiddleware(['Student']), async (req, res) => {
  try {
    const requests = await MentorRequest.find({ student_id: req.user.userId })
      .populate('mentor_id', 'name email avatar expertise')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: requests });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get requests', error: error.message });
  }
});

// Accept/Reject mentor request
router.patch('/request/:id/status', authMiddleware, roleMiddleware(['Mentor']), async (req, res) => {
  try {
    const { status } = req.body;

    if (!['Accepted', 'Rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status',
      });
    }

    const mentorRequest = await MentorRequest.findById(req.params.id);
    if (!mentorRequest) {
      return res.status(404).json({
        success: false,
        message: 'Mentor request not found',
      });
    }

    // Verify ownership
    if (mentorRequest.mentor_id.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this request',
      });
    }

    const updatedRequest = await MentorRequest.findByIdAndUpdate(
      req.params.id,
      { status, respondedAt: new Date() },
      { new: true }
    ).populate('student_id', 'name email').populate('mentor_id', 'name email');

    // Create notification for student
    await Notification.create({
      user_id: mentorRequest.student_id,
      type: 'Mentor',
      message: `Your mentorship request has been ${status.toLowerCase()}`,
      relatedId: mentorRequest._id,
      actionUrl: `/mentor-requests/${mentorRequest._id}`,
    });

    res.json({
      success: true,
      message: 'Mentor request status updated successfully',
      data: updatedRequest,
    });
  } catch (error) {
    console.error('Update mentor request status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update mentor request status',
      error: error.message,
    });
  }
});

export default router;
