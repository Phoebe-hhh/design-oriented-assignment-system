import express from 'express';
import BehaviorLog from '../models/BehaviorLog.js'; // 引入 BehaviorLog 模型

const router = express.Router();

// 保存行为日志
router.post('/behavior', async (req, res) => {
  const { userId, courseId, assignmentId, eventType, eventData } = req.body;

  // 打印接收到的数据，检查是否符合预期
  console.log('接收到的行为数据:', req.body);

  try {
    if (!userId || !courseId || !assignmentId || !eventType) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // 进行数据存储
    const behaviorLog = await BehaviorLog.create({
      userId,
      courseId,
      assignmentId,
      eventType,
      eventData,
    });

    res.status(201).json(behaviorLog);
  } catch (error) {
    console.error('服务器错误:', error);  // 记录错误到控制台
    res.status(500).json({ message: 'Error saving behavior log', error: error.message });
  }
});

export default router;
