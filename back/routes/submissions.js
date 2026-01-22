import express from 'express';
import User from '../models/user.js';       // 导入 User 模型
import Submission from '../models/submission.js';  // 导入 Submission 模型
import Assignment from '../models/assignment.js';  // 导入 Assignment 模型
import ScoreSubmission from '../models/scoresubmission.js';  // 导入 ScoreSubmission 模型（用于评分）

const router = express.Router();

router.get('/submissions/:assignmentId', async (req, res) => {
    const { assignmentId } = req.params;
    const { className, status } = req.query; // 获取查询参数

    if (!assignmentId) {
        return res.status(400).json({ error: '作业 ID 无效' });
    }

    try {
        // 查询作业
        const assignment = await Assignment.findByPk(assignmentId);
        if (!assignment) {
            return res.status(404).json({ error: '作业未找到' });
        }

        // 查询作业提交记录，并关联用户表
        let submissions = await Submission.findAll({
            where: { assignment_id: assignmentId },
            include: [
                {
                    model: User, // 关联 User 模型
                    as: 'User',  // 设置关联时使用的 alias
                    attributes: ['id', 'username', 'class_id']  // 返回这些字段
                }
            ]
        });

        // 根据 className 过滤，如果 className 为空则不过滤
        if (className) {
            submissions = submissions.filter(submission => submission.User.class_id === className);
        }

        // 为每个提交添加 status 字段
        submissions = await Promise.all(submissions.map(async (submission) => {
            const scoreCount = await ScoreSubmission.count({
                where: {
                    assignment_id: assignmentId,
                    student_id: submission.student_id,
                    score_type: 'teacher'  // 只计算教师评的评分记录
                }
            });
            const submissionStatus = scoreCount > 0 ? 'Graded' : 'UnGraded';
            submission.status = submissionStatus;  // 添加 status 字段
            return submission;
        }));

        // 根据 status 过滤，如果 status 为空则不过滤
        if (status) {
            submissions = submissions.filter(submission => submission.status === status);
        }

        // 返回作业详情和提交情况，包含是否已评分
        res.json({
            assignment: {
                id: assignment.id,
                title: assignment.title,
                content: assignment.content,
                due_date: assignment.due_date,
                start_date: assignment.start_date,
                grading_methods: assignment.grading_methods,
                attachments:assignment.attachments,
                criteriagroup_id:assignment.criteriagroup_id
            },
            submissions: submissions.map(submission => ({
                ...submission.toJSON(), // 转换 Sequelize 模型为普通对象
                status: submission.status  // 将 status 添加到每个提交记录
                
            }))
        });
    } catch (error) {
        console.error('获取作业提交列表失败:', error);
        res.status(500).json({ error: '获取提交列表失败' });
    }
});

export default router;