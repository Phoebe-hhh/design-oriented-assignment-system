//接口用于获取教师用户的课程信息
import express from 'express';
import Course from '../models/course.js';
import Evaluation from '../models/evaluation.js';
import Assignment from '../models/assignment.js';
import { Op } from 'sequelize';
import jwt from 'jsonwebtoken';

const router = express.Router();
router.get('/courses', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(403).json({ message: 'Token required' });

    const decoded = jwt.verify(token, 'your-secret-key');
    const { id: userId, role } = decoded;

    let courses;

    // 教师：获取自己教授的课程
    if (role === 'teacher') {
      courses = await Course.findAll({
        where: { teacher_id: userId },
        attributes: ['id', 'name', 'description', 'info']
      });
      if (courses.length === 0) {
        return res.status(404).json({ message: '未找到该教师的课程' });
      }
    }
    // 学生：获取所有课程
    else if (role === 'student') {
      courses = await Course.findAll({
        attributes: ['id', 'name', 'description', 'info']
      });
    }
    // 其他角色拒绝访问
    else {
      return res.status(403).json({ message: '无权访问此信息' });
    }

    res.json(courses);

  } catch (error) {
    console.error('错误:', error);
    res.status(500).json({ 
      message: '服务器错误',
      error: error.message 
    });
  }
});
export default router;
