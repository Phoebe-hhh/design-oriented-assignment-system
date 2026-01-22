import express from 'express';
import db from '../config/database.js';  // 假设你使用的是 mysql2 或类似的数据库配置

const router = express.Router();

// 提交作业接口
router.post('/submitAssignment', async (req, res) => {
    const { assignment_id, student_id, content, attachments } = req.body;

    // 校验必填字段
    if (!assignment_id || !student_id || !content) {
        return res.status(400).json({ error: '作业 ID、学生 ID 和作业内容为必填项' });
    }

    // 确保 attachments 是一个有效的数组并且不为空
    if (!attachments || attachments.length === 0) {
        return res.status(400).json({ success: false, message: 'No files provided' });
    }

    try {
        // 检查是否已提交过作业
        const checkQuery = `
            SELECT * FROM evaluation.submissions 
            WHERE assignment_id = ? AND student_id = ?;
        `;
        const checkResult = await db.query(checkQuery, { replacements: [assignment_id, student_id] });
        console.log("1")
        if (checkResult[0].length > 0) {
            // 如果已有提交记录，执行更新操作
            const updateQuery = `
                UPDATE evaluation.submissions
                SET content = ?, attachments = ?
                WHERE assignment_id = ? AND student_id = ?;
            `;
            const updateParameters = [
                content,
                JSON.stringify(attachments),
                assignment_id,
                student_id
            ];
            
            await db.query(updateQuery, { replacements: updateParameters });

            return res.status(200).json({
                success: true,
                message: '作业更新成功',
                assignment_id,
                student_id,
                attachments
            });
        } else {
            // 如果没有提交记录，执行插入操作
            const insertQuery = `
                INSERT INTO evaluation.submissions (assignment_id, student_id, content, attachments)
                VALUES (?, ?, ?, ?);
            `;
            const insertParameters = [
                assignment_id,
                student_id,
                content,
                JSON.stringify(attachments)
            ];
            
            const result = await db.query(insertQuery, { replacements: insertParameters });

            return res.status(200).json({
                success: true,
                message: '作业提交成功',
                submissionId: result[0].insertId,
                attachments
            });
        }
    } catch (error) {
        console.error('提交作业失败2:', error);
        res.status(500).json({ error: '提交作业失败，请稍后重试2' });
    }
});

export default router;
