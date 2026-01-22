import express from 'express';
import BehaviorLog from '../../models/BehaviorLog.js'; // 引入 BehaviorLog 模型

const router = express.Router();

// 获取作业的参与度指标
router.get('/getEngagementMetrics', async (req, res) => {
  const { assignmentId } = req.query;

  if (!assignmentId) {
    return res.status(400).json({ message: 'Assignment ID is required' });
  }

  try {
    // 查询 BehaviorLog 表，获取所有与该作业相关的日志
    const behaviorLogs = await BehaviorLog.findAll({
      where: { assignmentId },
    });

    // 计算参与度指标（比如：总停留时长）
    let totalStayTime = 0;
    behaviorLogs.forEach(log => {
      if (log.eventType === 'stay_assignment') {
        totalStayTime += log.eventData.duration; // 假设 eventData 存储了停留时长
      }
    });

    // 返回参与度指标
    res.status(200).json({ engagementMetrics: totalStayTime });
  } catch (error) {
    console.error('获取参与度数据失败:', error);
    res.status(500).json({ message: 'Error fetching engagement metrics', error: error.message });
  }
});

export default router;
