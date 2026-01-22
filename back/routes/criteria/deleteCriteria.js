import express from 'express';
import db from '../../config/database.js';
import EvaluationCriteria from '../../models/evaluationCriteria.js';

const router = express.Router();

// 删除评价标准
router.delete('/deleteCriteria', async (req, res) => {
  try {
    const { name, teacher_id } = req.body;

    // 查找是否存在该评价标准，且该标准属于指定教师
    const criteria = await EvaluationCriteria.findOne({
      where: {
        name: name,  // 根据 name 查找
        teacher_id: teacher_id  // 根据 teacher_id 查找，确保该标准属于指定教师
      },
    });

    if (!criteria) {
      return res.status(404).json({ message: '未找到对应的评价标准或该标准不属于指定教师' });
    }

    // 删除该评价标准
    await criteria.destroy();

    res.json({ message: '评价标准删除成功' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '服务器错误' });
  }
});

export default router;
