import express from 'express';
import Review from '../models/Review.js'; // 导入 Review 模型

const router = express.Router();

// 保存评审数据
router.post('/review', async (req, res) => {
  try {
    const { submissionId, reviewerId, scores, comments } = req.body;
    const review = await Review.create({
      submissionId,
      reviewerId,
      scores,
      comments,
    });
    res.status(201).json(review);
  } catch (err) {
    res.status(500).json({ message: 'Error saving review data', error: err.message });
  }
});

export default router;
