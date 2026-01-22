import express from 'express';
import db from '../../config/database.js';
import EvaluationCriteria from '../../models/evaluationCriteria.js';  // 只需要 EvaluationCriteria 模型
import { Op } from 'sequelize';

const router = express.Router();

// 获取所有评价标准
router.get('/getDetailCriteria', async (req, res) => {
  try {
    const teacherId = req.query.teacher_id;  // 假设教师 ID 从 query 参数中获取
    if (!teacherId) {
      return res.status(400).json({ message: "缺少教师 ID" });
    }

    // 获取指定教师的所有评价标准组
    const criteria = await EvaluationCriteria.findAll({
      where: { teacher_id: teacherId }  // 过滤出该教师的评价标准组
    });



    // 如果没有找到数据
    if (!criteria.length) {
      return res.status(404).json({ message: '没有找到评价标准数据' });
    }

    // 返回查询结果
    res.json(criteria);  // 返回所有的评价标准
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '服务器错误' });
  }
});

export default router;
