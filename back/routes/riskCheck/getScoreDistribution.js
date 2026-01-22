import express from 'express';
import Review from '../../models/Review.js'; // 引入 Review 模型

const router = express.Router();

// 获取作业的分数分布
router.get('/getScoreDistribution', async (req, res) => {
  const { assignmentId } = req.query;

  if (!assignmentId) {
    return res.status(400).json({ message: 'Assignment ID is required' });
  }

  try {
    // 获取所有评分数据
    const reviews = await Review.findAll({
      where: { assignmentId },
      attributes: ['score'],
    });

    // 分数段统计
    const scoreBins = {
      '<60': 0,
      '60-69': 0,
      '70-79': 0,
      '80-89': 0,
      '90-100': 0,
    };

    // 根据分数划分到不同的分数段
    reviews.forEach(review => {
      const score = review.score;
      if (score < 60) {
        scoreBins['<60']++;
      } else if (score < 70) {
        scoreBins['60-69']++;
      } else if (score < 80) {
        scoreBins['70-79']++;
      } else if (score < 90) {
        scoreBins['80-89']++;
      } else {
        scoreBins['90-100']++;
      }
    });

    // 返回分数段统计
    res.status(200).json({ scoreBins });
  } catch (error) {
    console.error('获取分数分布失败:', error);
    res.status(500).json({ message: 'Error fetching score distribution', error: error.message });
  }
});

export default router;
