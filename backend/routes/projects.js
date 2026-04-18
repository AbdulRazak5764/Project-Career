import express from 'express';
import Project from '../models/Project.js';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Get all projects with pagination and filters
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, status = 'Open', skills } = req.query;
    const skip = (page - 1) * limit;

    let query = { status, visibility: 'public' };
    if (skills) {
      query.skillsRequired = { $in: skills.split(',') };
    }

    const projects = await Project.find(query)
      .populate('company_id', 'name email avatar bio')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Project.countDocuments(query);

    res.json({
      success: true,
      data: projects,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get projects',
      error: error.message,
    });
  }
});

// Get single project
router.get('/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('company_id', 'name email avatar bio')
      .populate('selectedStudent', 'name email avatar');

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    res.json({
      success: true,
      data: project,
    });
  } catch (error) {
    console.error('Get project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get project',
      error: error.message,
    });
  }
});

// Create project (Company only)
router.post('/', authMiddleware, roleMiddleware(['Company']), async (req, res) => {
  try {
    const { title, description, budget, deadline, skillsRequired } = req.body;

    // Validation
    if (!title || !description || !budget || !deadline) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields',
      });
    }

    const newProject = new Project({
      title,
      description,
      budget,
      deadline,
      skillsRequired: skillsRequired || [],
      company_id: req.user.userId,
      visibility: 'public',
    });

    await newProject.save();
    const populatedProject = await newProject.populate('company_id', 'name email avatar bio');

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: populatedProject,
    });
  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create project',
      error: error.message,
    });
  }
});

// Update project (Company only, owner verification)
router.patch('/:id', authMiddleware, roleMiddleware(['Company']), async (req, res) => {
  try {
    const { title, description, budget, deadline, skillsRequired, status } = req.body;

    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    // Verify ownership
    if (project.company_id.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this project',
      });
    }

    const updatedProject = await Project.findByIdAndUpdate(
      req.params.id,
      { title, description, budget, deadline, skillsRequired, status, updatedAt: new Date() },
      { new: true, runValidators: true }
    ).populate('company_id', 'name email avatar bio');

    res.json({
      success: true,
      message: 'Project updated successfully',
      data: updatedProject,
    });
  } catch (error) {
    console.error('Update project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update project',
      error: error.message,
    });
  }
});

// Delete project (Company only, owner verification)
router.delete('/:id', authMiddleware, roleMiddleware(['Company']), async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    // Verify ownership
    if (project.company_id.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this project',
      });
    }

    await Project.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Project deleted successfully',
    });
  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete project',
      error: error.message,
    });
  }
});

// Submit work (Student only)
router.patch('/:id/submit', authMiddleware, roleMiddleware(['Student']), async (req, res) => {
  try {
    const { submissionUrl, submissionNotes } = req.body;
    const project = await Project.findById(req.params.id);
    
    if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
    
    if (project.selectedStudent?.toString() !== req.user.userId) {
      return res.status(403).json({ success: false, message: 'Not authorized to submit for this project' });
    }

    const updatedProject = await Project.findByIdAndUpdate(
      req.params.id,
      { submissionUrl, submissionNotes, status: 'Completed', updatedAt: new Date() },
      { new: true }
    );

    res.json({ success: true, message: 'Work submitted successfully!', data: updatedProject });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to submit work', error: error.message });
  }
});

// Process payment (Company only)
router.patch('/:id/pay', authMiddleware, roleMiddleware(['Company']), async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    
    if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
    
    if (project.company_id.toString() !== req.user.userId) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const updatedProject = await Project.findByIdAndUpdate(
      req.params.id,
      { paymentStatus: 'Paid', status: 'Closed', updatedAt: new Date() },
      { new: true }
    );

    res.json({ success: true, message: 'Payment processed successfully!', data: updatedProject });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to process payment', error: error.message });
  }
});

export default router;
