import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../../models/user.js';
import LogAction from '../../models/LogAction.js';
import db from '../../config/database.js';

// 假设使用 Express.js 作为后端框架
const router = express.Router();

// 记录学生的操作日志
// import LogAction from '../../models/LogAction.js';

router.post('/postLogAction', async (req, res) => {
    const { userId, assignmentId, actionType, details } = req.body;

    if (!userId || !assignmentId || !actionType) {
        return res.status(400).json({ message: 'Missing required fields' });
    }

    try {
        const newLogAction = await LogAction.create({
            user_id: userId,
            assignment_id: assignmentId,
            action_type: actionType,
            details: details
        });

        res.status(200).json({ message: 'Log action recorded successfully', data: newLogAction });
    } catch (err) {
        console.error('Error recording log action:', err);
        res.status(500).json({ message: 'Error recording log action', error: err });
    }
});



export default router;

