import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../../models/user.js';
import LogAction from '../../models/LogAction.js';
import db from '../../config/database.js';
const router = express.Router();
// 更新日志的 details 字段
router.post('/updateLogDetails', async (req, res) => {
    const { logId, details } = req.body;

    console.log('req.body',req.body)
    if (!logId || !details) {
        return res.status(400).json({ message: 'Missing required fields' });
    }

    try {
        // 查找该 log 是否存在
        const logAction = await LogAction.findByPk(logId);

        if (!logAction) {
            return res.status(404).json({ message: 'Log action not found' });
        }

        // 更新 log 的 details 字段
        logAction.details = details;

        // 保存更新后的 log
        await logAction.save();

        res.status(200).json({ message: 'Log details updated successfully', data: logAction });
    } catch (err) {
        console.error('Error updating log details:', err);
        res.status(500).json({ message: 'Error updating log details', error: err });
    }
});

export default router;
