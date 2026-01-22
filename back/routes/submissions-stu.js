import express from 'express';
import User from '../models/user.js';       // 导入 User 模型
import Submission from '../models/submission.js';  // 导入 Submission 模型
import Assignment from '../models/assignment.js';  // 导入 Assignment 模型
import ScoreSubmission from '../models/scoresubmission.js';  // 导入 ScoreSubmission 模型（用于评分）

const router = express.Router();

router.get('/submissionsStu/:assignmentId', async (req, res) => {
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

        // 获取作业的评分方法（如自评、互评）
        const gradingMethods = assignment.grading_methods || [];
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
        console.log("submissions",submissions);

        // 为每个提交添加 status 字段
        submissions = await Promise.all(submissions.map(async (submission) => {
            const userId = submission.student_id;
            const scoreCount = await ScoreSubmission.count({
                where: {
                    assignment_id: assignmentId,
                    student_id: userId,
                    score_type: 'teacher'
                }
            });

            // 添加自评状态
            let selfScoreCount = 0;
            let peerScoreCount = 0;

            if (gradingMethods.includes('self')) {
                selfScoreCount = await ScoreSubmission.count({
                    where: {
                        assignment_id: assignmentId,
                        student_id: userId,
                        score_type: 'self'
                    }
                });
            }

            // 添加互评分数
            if (gradingMethods.includes('peer')) {
                peerScoreCount = await ScoreSubmission.count({
                    where: {
                        assignment_id: assignmentId,
                        student_id: userId,
                        score_type: 'peer'
                    }
                });
            }

            const submissionStatus = scoreCount > 0 ? 'Graded' : 'Ungraded';

            // 判断是否已完成自评和互评
            const selfReviewStatus = selfScoreCount > 0 ? 'Graded' : 'Ungraded';
            const peerReviewStatus = peerScoreCount > 0 ? 'Graded' : 'Ungraded';

            submission.status = submissionStatus;  // 添加教师评分状态
            submission.selfReviewStatus = selfReviewStatus;  // 添加自评状态
            submission.peerReviewStatus = peerReviewStatus;  // 添加互评状态

            return submission;
        }));

        // 根据 status 过滤，如果 status 为空则不过滤
        if (status) {
            submissions = submissions.filter(submission => submission.status === status);
        }

        // 返回作业详情和提交情况，包含自评、互评状态
        res.json({
            assignment: {
                id: assignment.id,
                title: assignment.title,
                content: assignment.content,
                due_date: assignment.due_date,
                start_date: assignment.start_date,
                grading_methods: gradingMethods,
                attachments: assignment.attachments
            },
            submissions: submissions.map(submission => ({
                ...submission.toJSON(), // 转换 Sequelize 模型为普通对象
                status: submission.status,  // 教师评分状态
                selfReviewStatus: submission.selfReviewStatus,  // 自评状态
                peerReviewStatus: submission.peerReviewStatus  // 互评状态
            }))
        });
    } catch (error) {
        console.error('获取作业提交列表失败:', error);
        res.status(500).json({ error: '获取提交列表失败' });
    }
});

export default router;
