import express from 'express';
import ReviewFlag from '../models/ReviewFlag.js'; // 导入 ReviewFlag 模型

const router = express.Router();

// 保存复核标记
router.post('/review-flag', async (req, res) => {
  try {
    const { reviewId, flagType, payload } = req.body;
    const reviewFlag = await ReviewFlag.create({
      reviewId,
      flagType,
      payload,
    });
    res.status(201).json(reviewFlag);
  } catch (err) {
    res.status(500).json({ message: 'Error saving review flag', error: err.message });
  }
});

// 获取待复核的标记
router.get('/review-flags/pending', async (req, res) => {
  try {
    const flags = await ReviewFlag.findAll({
      where: { resolved: false },
      order: [['createdAt', 'DESC']],
    });
    res.status(200).json(flags);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching review flags', error: err.message });
  }
});

export default router;
