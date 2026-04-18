import express from 'express';
import Application from '../models/Application.js';
import Project from '../models/Project.js';
import Notification from '../models/Notification.js';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Submit application (Student only)
router.post('/', authMiddleware, roleMiddleware(['Student']), async (req, res) => {
  try {
    const { project_id, coverLetter } = req.body;

    if (!project_id) {
      return res.status(400).json({
        success: false,
        message: 'Project ID required',
      });
    }

    // Check if project exists
    const project = await Project.findById(project_id);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    // Check if already applied
    const existingApplication = await Application.findOne({
      project_id,
      student_id: req.user.userId,
    });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied for this project',
      });
    }

    const newApplication = new Application({
      project_id,
      student_id: req.user.userId,
      coverLetter,
    });

    await newApplication.save();

    // Increment application count
    await Project.findByIdAndUpdate(project_id, {
      $inc: { applicationCount: 1 },
    });

    // Create notification for company
    await Notification.create({
      user_id: project.company_id,
      type: 'Application',
      message: 'New application received',
      relatedId: newApplication._id,
      actionUrl: `/applications/${newApplication._id}`,
    });

    const populatedApplication = await newApplication.populate([
      { path: 'project_id', select: 'title' },
      { path: 'student_id', select: 'name email avatar' }
    ]);

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: populatedApplication,
    });
  } catch (error) {
    console.error('Submit application error:', error);
    res.status(500).json({
      success: false,
      message: `Failed to submit: ${error.message}`,
      error: error.message,
    });
  }
});

// Get applications (filtered by role)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const skip = (page - 1) * limit;

    let query = {};

    if (req.user.role === 'Student') {
      query.student_id = req.user.userId;
    } else if (req.user.role === 'Company') {
      const projects = await Project.find({ company_id: req.user.userId });
      query.project_id = { $in: projects.map(p => p._id) };
    }

    if (status) {
      query.status = status;
    }

    const applications = await Application.find(query)
      .populate('project_id', 'title budget deadline status submissionUrl paymentStatus company_id')
      .populate('student_id', 'name email avatar bio')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Application.countDocuments(query);

    res.json({
      success: true,
      data: applications,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get applications',
      error: error.message,
    });
  }
});

// Update application status (Company only)
router.patch('/:id/status', authMiddleware, roleMiddleware(['Company']), async (req, res) => {
  try {
    const { status, feedback } = req.body;

    if (!['Accepted', 'Rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status',
      });
    }

    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    // Verify ownership
    const project = await Project.findById(application.project_id);
    if (project.company_id.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this application',
      });
    }

    const updatedApplication = await Application.findByIdAndUpdate(
      req.params.id,
      { status, feedback, respondedAt: new Date(), updatedAt: new Date() },
      { new: true }
    );
    await updatedApplication.populate([
      { path: 'project_id', select: 'title' },
      { path: 'student_id', select: 'name email' }
    ]);

    // If accepted, update project with selected student
    if (status === 'Accepted') {
      await Project.findByIdAndUpdate(application.project_id, {
        selectedStudent: application.student_id,
        status: 'In Progress',
      });
    }

    // Create notification for student
    await Notification.create({
      user_id: application.student_id,
      type: 'Application',
      message: `Your application has been ${status.toLowerCase()}`,
      relatedId: application._id,
      actionUrl: `/applications/${application._id}`,
    });

    res.json({
      success: true,
      message: 'Application status updated successfully',
      data: updatedApplication,
    });
  } catch (error) {
    console.error('Update application status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update application status',
      error: error.message,
    });
  }
});

export default router;
