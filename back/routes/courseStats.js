import express from 'express';
import Course from '../models/course.js';
import Evaluation from '../models/evaluation.js';
import Assignment from '../models/assignment.js';
import Submission from '../models/submission.js'; // 引入 submissions 表
import { Op } from 'sequelize';
import jwt from 'jsonwebtoken';

const router = express.Router();

// 获取课程统计信息
router.get('/course-stats', async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(403).json({ message: 'Token required' });
  }

  try {
    const decoded = jwt.verify(token, 'your-secret-key');
    const { id: userId, role } = decoded;

    // 如果身份不是老师，查询所有课程
    let courses;
    if (role === 'teacher') {
      // 如果是老师，则查询该老师负责的课程
      courses = await Course.findAll({
        where: { teacher_id: userId },
      });

      if (courses.length === 0) {
        return res.status(404).json({ message: 'No courses found for this teacher' });
      }
    } else {
      // 如果不是老师，返回所有课程
      courses = await Course.findAll();
    }

    const courseStats = [];

    for (const course of courses) {
      const assignments = await Assignment.findAll({
        where: { course_id: course.id },
      });

      let totalAssignments = assignments.length;
      let totalScore = 0;
      let totalCount = 0;
      let totalSubmissions = 0;
      let gradedSubmissions = 0;

      for (const assignment of assignments) {
        // 查询该作业的提交数
        const submissionCount = await Submission.count({
          where: { assignment_id: assignment.id },
        });
        totalSubmissions += submissionCount;

        // 查询已批改（教师评分已填写）的作业数
        const gradedCount = await Evaluation.count({
          where: {
            assignment_id: assignment.id,
            teacher_score: { [Op.ne]: null }, // 统计 `teacher_score` 不为空的数量
          },
        });
        gradedSubmissions += gradedCount;

        // 计算平均分
        const evaluationRecords = await Evaluation.findAll({
          where: { assignment_id: assignment.id },
          attributes: ['self_score', 'peer_score', 'teacher_score'],
        });

        for (const record of evaluationRecords) {
          totalScore += (record.self_score || 0) + (record.peer_score || 0) + (record.teacher_score || 0);
          totalCount += 3;
        }
      }

      const averageScore = totalCount > 0 ? totalScore / totalCount : 0;
      const pendingAssignmentsCount = totalSubmissions - gradedSubmissions; // 待批改作业量

      courseStats.push({
        course,
        averageScore,
        totalAssignments,
        pendingAssignmentsCount,
        gradedAssignmentsCount: gradedSubmissions, // 已批改作业量
      });
    }

    res.json(courseStats);

  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

export default router;
