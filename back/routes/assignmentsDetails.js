import express from 'express';
import Assignment from '../models/assignment.js';

const router = express.Router();

// 获取课程的作业列表或单个作业的详细信息
router.get('/assignmentsDetails', async (req, res) => {
    const { courseId, assignmentId } = req.query; // 获取查询参数中的 courseId 和 assignmentId

    // 根据 courseId 获取课程的所有作业
    if (courseId) {
        try {
            const assignments = await Assignment.findAll({
                where: { course_id: courseId }
            });
            res.json({ success: true, assignments });
        } catch (err) {
            console.error(err);
            res.status(500).json({ success: false, message: '服务器错误' });
        }
    } 
    // 根据 assignmentId 获取单个作业的详细信息
    else if (assignmentId) {
        try {
            const assignment = await Assignment.findOne({
                where: { id: assignmentId }
            });
            if (assignment) {
                res.json({ success: true, assignment });
            } else {
                res.status(404).json({ success: false, message: '未找到作业' });
            }
        } catch (err) {
            console.error(err);
            res.status(500).json({ success: false, message: '服务器错误' });
        }
    } 
    // 没有提供 courseId 或 assignmentId
    else {
        res.status(400).json({ success: false, message: '缺少课程 ID 或作业 ID' });
    }
});

export default router;
