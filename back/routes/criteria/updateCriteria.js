import express from 'express';
import db from '../../config/database.js';
import EvaluationCriteria from '../../models/evaluationCriteria.js';

const router = express.Router();

// 更新评价标准的描述
router.put('/updateCriteria', async (req, res) => {
  try {
    const { name, description } = req.body;

    // 查找是否存在该评价标准
    const criteria = await EvaluationCriteria.findOne({
      where: {
        name: name,  // 根据 name 查找
      },
    });

    if (!criteria) {
      return res.status(404).json({ message: '未找到对应的评价标准' });
    }

    // 更新 description
    criteria.description = description;
    await criteria.save();  // 保存更新后的数据

    res.json({ message: '评价标准描述更新成功', data: criteria });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '服务器错误' });
  }
});

export default router;
