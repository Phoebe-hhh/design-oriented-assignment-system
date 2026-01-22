import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../../models/user.js';
import LogAction from '../../models/LogAction.js';
import db from '../../config/database.js';
import dayjs from 'dayjs';  // 引入 dayjs 库进行日期格式化

const router = express.Router();

// 获取学生在某个作业下的操作记录，并添加颜色字段
router.get('/getLogActions/:userId/:assignmentId', async (req, res) => {
    const { userId, assignmentId } = req.params;

    try {
        // 定义颜色数组，最多五种颜色
        const blueShades = ["#E3F2FD", "#BBDEFB", "#90CAF9", "#64B5F6", "#42A5F5"];

        // 查询操作记录
        const logActions = await LogAction.findAll({
            where: {
                user_id: userId,
                assignment_id: assignmentId
            },
            order: [['timestamp', 'DESC']]  // 按时间倒序排列
        });

        // 如果没有找到任何日志记录
        if (logActions.length === 0) {
            return res.status(200).json({ message: 'No log actions found for this student and assignment.',data:[] });
        }

        // 为每条日志添加 color 和格式化时间字段
        logActions.forEach((log, index) => {
            log.dataValues.color = blueShades[index % blueShades.length];  // 循环使用颜色数组中的颜色
            log.dataValues.timestamp = dayjs(log.timestamp).format("YYYY-MM-DD HH:mm");  // 格式化时间
        });

        res.status(200).json({ message: 'Log actions retrieved successfully', data: logActions });
    } catch (err) {
        console.error('Error fetching log actions:', err);
        res.status(500).json({ message: 'Error fetching log actions', error: err });
    }
});

export default router;
