import express from 'express';
import Message from '../models/Message.js';
import MentorRequest from '../models/MentorRequest.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Get chat history between two users
router.get('/:otherUserId', authMiddleware, async (req, res) => {
  try {
    const { otherUserId } = req.params;
    const userId = req.user.userId;

    // Optional: Check if they are connected (Student/Mentor)
    const isMentorMatch = await MentorRequest.findOne({
      $or: [
        { student_id: userId, mentor_id: otherUserId, status: 'Accepted' },
        { student_id: otherUserId, mentor_id: userId, status: 'Accepted' }
      ]
    });

    if (!isMentorMatch) {
      return res.status(403).json({
        success: false,
        message: 'No active mentorship connection found'
      });
    }

    const messages = await Message.find({
      $or: [
        { sender_id: userId, receiver_id: otherUserId },
        { sender_id: otherUserId, receiver_id: userId }
      ]
    }).sort({ createdAt: 1 });

    res.json({
      success: true,
      data: messages
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch messages',
      error: error.message
    });
  }
});

// Send a message (HTTP fallback or initial message)
router.post('/send', authMiddleware, async (req, res) => {
  try {
    const { receiver_id, content } = req.body;
    const sender_id = req.user.userId;

    const message = new Message({
      sender_id,
      receiver_id,
      content,
    });

    await message.save();

    res.status(201).json({
      success: true,
      data: message
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to send message',
      error: error.message
    });
  }
});

export default router;
