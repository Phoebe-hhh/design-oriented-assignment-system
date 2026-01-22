import express from 'express';
import db from '../../config/database.js';
import Criteriagroup from '../../models/criteriagroup.js';

const router = express.Router();
router.put('/updateCriteriaGroup', async (req, res) => {
  try {
    const { id, title, description, criteria_ids } = req.body;

    // 查找该评价组
    const criteriaGroup = await Criteriagroup.findOne({
      where: { id: id }
    });

    if (!criteriaGroup) {
      return res.status(404).json({ message: '未找到对应的评价组' });
    }

    // 更新评价组
    criteriaGroup.title = title || criteriaGroup.title;
    criteriaGroup.description = description || criteriaGroup.description;
    criteriaGroup.criteria_ids = criteria_ids || criteriaGroup.criteria_ids;

    // 保存更新
    await criteriaGroup.save();

    res.json({
      message: '评价组更新成功',
      data: criteriaGroup
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '服务器错误' });
  }
});

export default router;
