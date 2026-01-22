import express from 'express';
import db from '../../config/database.js';
import EvaluationCriteria from '../../models/evaluationCriteria.js';

const router = express.Router();

// 插入新的评价标准
router.post('/insertCriteria', async (req, res) => {
  try {
    const { name, description, teacher_id } = req.body;

    // 检查必需的字段是否都存在
    if (!teacher_id) {
      return res.status(400).json({ message: '教师 ID 是必需的' });
    }

    if (!name || !description) {
      return res.status(400).json({ message: '评价标准名称和描述是必需的' });
    }

    // 检查评价标准是否已存在（根据 teacher_id 和 name 字段）
    const existingCriteria = await EvaluationCriteria.findOne({
      where: {
        teacher_id: teacher_id,  // 根据教师 ID 查找
        name: name,              // 按照名称查找
      },
    });

    if (existingCriteria) {
      return res.status(400).json({ message: '该教师的评价标准已存在' });
    }

    // 如果不存在，插入新评价标准
    const newCriteria = await EvaluationCriteria.create({
      name,
      description,
      teacher_id,  // 保存教师 ID
    });

    res.status(201).json({ message: '评价标准创建成功', data: newCriteria });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '服务器错误' });
  }
});

export default router;
