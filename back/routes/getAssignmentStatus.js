import express from 'express';
import { Op } from 'sequelize';
import Assignment from '../models/assignment.js';
import Submission from '../models/submission.js';
import Course from '../models/course.js';  // 引入 Course 模型
import dayjs from 'dayjs'; // 使用 dayjs 库来处理日期
import jwt from 'jsonwebtoken';
import Criteriagroup from '../models/criteriagroup.js';

const router = express.Router();

// 获取未提交且未过期的作业的接口
router.get('/getAssignmentStatus', async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(403).json({ message: 'Token required' });
  }

  try {
      const decoded = jwt.verify(token, 'your-secret-key');
          const { id: userId } = decoded;
    console.log('Received studentId:', userId);

    // 获取当前日期
    const currentDate = dayjs().format('YYYY-MM-DD');

    // 查询所有作业
    const assignments = await Assignment.findAll();

    // 查询该学生的所有已提交作业
    const submissions = await Submission.findAll({
      where: {
        student_id: userId,
      },
      attributes: ['assignment_id'], // 只获取作业ID
    });
    console.log("一提交的数据",submissions);

    // 获取已提交作业的ID列表
    const submittedAssignmentIds = submissions.map(sub => sub.assignment_id);

    // 过滤出未提交且未过期的作业
    const unsubmittedAssignments = [];

    for (const assignment of assignments) {
      // 判断作业是否已过期，且是否未提交
      if (!submittedAssignmentIds.includes(assignment.id) && dayjs(assignment.due_date).isAfter(currentDate)) {
        // 获取课程名称
        const course = await Course.findByPk(assignment.course_id);
        if (course) {
          unsubmittedAssignments.push({
            assignmentId: assignment.id,
            assignmentName: assignment.title,
            courseName: course.name,
            start_date:assignment.start_date,
            due_date: assignment.due_date,
            student_id: userId,
            criteriagroup_id: assignment.criteriagroup_id
          });
        }
      }
    }

    // 返回未提交且未过期的作业列表
    res.json({ unsubmittedAssignments });
  } catch (error) {
    console.error('Error occurred:', error);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

export default router;
