import express from 'express';
import jwt from 'jsonwebtoken';
import scoresubmissions from '../models/scoresubmission.js';
const router = express.Router();

router.get('/getScores', async (req, res) => {
    const { studentId, assignmentId } = req.query;
    // Log the incoming query parameters to debug their values
    console.log(`Received studentId: ${studentId}, assignmentId: ${assignmentId}`);

    // Validate the query parameters
    if (!studentId || !assignmentId) {
        return res.status(400).json({ success: false, message: 'Missing studentId or assignmentId parameter.' });
    }
    try {
        // 使用Sequelize查询数据库
        const scores = await scoresubmissions.findAll({
            where: {
                student_id: studentId,
                assignment_id: assignmentId
            }
        });

        if(scores.length > 0) {
            res.json({ success: true, data: scores });
        } else {
            res.status(404).json({ success: false, message: 'No scores found for this student and assignment.' });
        }
    } catch (error) {
        console.error('Error fetching scores:', error);
        res.status(500).json({ success: false, message: 'Server error while fetching scores.' });
    }
});

export default router;
