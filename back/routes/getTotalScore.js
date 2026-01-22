import express from 'express';
import Evaluation from '../models/evaluation.js'; // 确保这个路径匹配你的项目结构
import Assignment from '../models/assignment.js'; // 引入作业模型以便能查询作业信息
const router = express.Router();


// 获取指定作业的评分信息，如果提供了 userId 和 courseId，则返回指定用户在该课程的所有作业的评分信息
router.get('/getTotalScore', async (req, res) => {
    const { assignmentId, userId, courseId } = req.query;

    try {
        if (userId && courseId) {
            console.log("courseID", courseId);
            // 查找这个学生这门课程的所有作业评分记录
            const evaluations = await Evaluation.findAll({
                where: {
                    user_id: userId,
                    course_id: courseId,
                    status: 'completed'
                }
            });

            if (!evaluations || evaluations.length === 0) {
                return res.json({ message: '未找到对应的评分记录' });
            }

            // 返回评分记录
            res.json(evaluations.map(evaluation => ({
                assignmentId: evaluation.assignment_id,
                totalScore: evaluation.total_score,
                selfScore: evaluation.self_score,
                peerScore: evaluation.peer_score,
                teacherScore: evaluation.teacher_score,
                status: evaluation.status
            })));
        } else if (assignmentId) {
            // 查找指定作业的评分记录
            const evaluationQuery = {
                assignment_id: assignmentId
            };

            if (userId) { // 如果提供了userId，添加到查询条件中
                evaluationQuery.user_id = userId;
            }

            const evaluations = await Evaluation.findAll({
                where: evaluationQuery
            });

            if (!evaluations || evaluations.length === 0) {
                return res.json({ message: '未找到对应的评分记录' });
            }

            // 根据查询结果的不同返回单个记录或多个记录
            if (userId) {
                const evaluation = evaluations[0];
                if (evaluation.status === 'pending') {
                    res.json({ message: '等待评分中' });
                } else if (evaluation.status === 'completed') {
                    res.json({
                        totalScore: evaluation.total_score,
                        selfScore: evaluation.self_score,
                        peerScore: evaluation.peer_score,
                        teacherScore: evaluation.teacher_score
                    });
                } else {
                    res.status(500).json({ error: '未知的评分状态' });
                }
            } else {
                res.json(evaluations);
            }
        } else if (courseId) {
            // 查找指定课程的所有作业评分记录
            const evaluations = await Evaluation.findAll({
                where: {
                    course_id: courseId
                }
            });

            if (!evaluations || evaluations.length === 0) {
                return res.json({ message: '未找到该课程的评分记录' });
            }

            // 返回评分记录
            res.json(evaluations.map(evaluation => ({
                assignmentId: evaluation.assignment_id,
                userId: evaluation.user_id,
                totalScore: evaluation.total_score,
                selfScore: evaluation.self_score,
                peerScore: evaluation.peer_score,
                teacherScore: evaluation.teacher_score,
                status: evaluation.status
            })));
        } else {
            return res.status(400).json({ error: '缺少必要的查询参数：assignmentId 或 userId/courseId组合' });
        }
    } catch (error) {
        console.error('查询评分信息失败:', error);
        res.status(500).json({ error: '查询评分信息时发生错误' });
    }
});

export default router;
