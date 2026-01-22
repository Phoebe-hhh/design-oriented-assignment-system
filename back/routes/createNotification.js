// notificationController.js
import express from 'express';
import Assignment from '../models/assignment.js';
import Notifications from '../models/notification.js';
import User from '../models/user.js';import jwt from 'jsonwebtoken';
import { Op } from 'sequelize';

const router = express.Router();

export const createCustomNotification = async (req, res) => {
  const { message } = req.body;

  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(403).json({ message: 'Token required' });
  }

  try {
    const decoded = jwt.verify(token, 'your-secret-key');
    const { id: userId, role } = decoded;

    if (role !== 'teacher') {
      return res.status(403).json({ message: 'You must be a teacher to create notifications' });
    }

    // 创建自定义通知
    const notification = await Notifications.create({
      user_id: userId, // 教师发布的通知
      message,
    });

    res.status(200).json({
      message: '通知发布成功',
      notification,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
};
