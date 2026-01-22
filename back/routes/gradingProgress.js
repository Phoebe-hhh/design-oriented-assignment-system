import express from 'express';
import Course from '../models/course.js';
import Evaluation from '../models/evaluation.js';
import Assignment from '../models/assignment.js';
import Submission from '../models/submission.js'; // 引入 submissions 表
import { Op } from 'sequelize';
import jwt from 'jsonwebtoken';
import db from '../config/database.js';

const router = express.Router();
const models = {
  Course,
  Assignment,
  Evaluation,
  // 其他模型...
};

// 初始化模型关联
Object.values(models).forEach(model => {
  if (model.associate) {
    model.associate(models);
  }
});
// 新增获取所有课程批改进度的接口
router.get('/gradingProgress', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(403).json({ message: 'Token required' });
    }
  
    try {
      const decoded = jwt.verify(token, 'your-secret-key');
      const { id: userId, role } = decoded;
  
      if (role !== 'teacher') {
        return res.status(403).json({ message: 'You must be a teacher to view this information' });
      }
  
      // 获取该教师所教授的所有课程
      const courses = await Course.findAll({
        where: { teacher_id: userId },
      });
  
      if (courses.length === 0) {
        return res.status(404).json({ message: 'No courses found for this teacher' });
      }
  
      let totalPending = 0; // 总待批改作业数
      let totalGraded = 0;  // 总已批改作业数
      let totalAssignments = 0; // 总作业数
  
      for (const course of courses) {
        const assignments = await Assignment.findAll({
          where: { course_id: course.id },
          include: [{
            model: Evaluation,
            as: 'evaluations', // 使用别名
            attributes: ['self_score', 'peer_score', 'teacher_score'],
            required: false,
          }],
        });
  
        let pendingAssignments = 0;
        let gradedAssignments = 0;
  
        assignments.forEach((assignment) => {
          if (assignment.Evaluations) {
            assignment.Evaluations.forEach((evaluation) => {
              if (!evaluation.self_score || !evaluation.peer_score || !evaluation.teacher_score) {
                pendingAssignments++;
              } else {
                gradedAssignments++;
              }
            });
          }
        });
  
        totalPending += pendingAssignments;
        totalGraded += gradedAssignments;
        totalAssignments += assignments.length;
      }
  
      const gradingProgress = totalAssignments > 0 ? ((totalGraded-totalPending) / totalGraded) * 100 : 0;
  
      // 返回教师的所有课程的批改进度信息
      res.json({
        totalAssignments,
        totalPending,
        totalGraded,
        gradingProgress,
      });
  
    } catch (error) {
      console.error('Error:', error);
      res.status(500).json({ message: '服务器错误', error: error.message });
    }
  });
  
export default router;
