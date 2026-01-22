import express from 'express';
import BehaviorLog from '../../models/BehaviorLog.js';
import Submission from '../../models/Submission.js'; // 引入 Submission 模型

const router = express.Router();

// 获取作业的风险评分
router.get('/getRiskScore', async (req, res) => {
  const { assignmentId, userId } = req.query;

  // 验证传入的参数
  if (!assignmentId || !userId) {
    return res.status(400).json({ message: 'assignmentId and userId are required' });
  }

  try {
    /** 1️⃣ 行为侧：停留时长 */
    const logs = await BehaviorLog.findAll({
      where: { assignmentId, userId },  // 使用 assignmentId 和 userId 进行查询
    });

    let totalStayTime = 0;
    logs.forEach(log => {
      if (
        log.eventType === 'stay_assignment' &&
        log.eventData &&
        log.eventData.duration
      ) {
        totalStayTime += Number(log.eventData.duration); // 累加停留时长
      }
    });

    console.log('总停留时长:', totalStayTime); // 打印日志查看停留时长

    /** 2️⃣ 结果侧：最终总分（通过 Submission 查找总分） */
    const submission = await Submission.findOne({
      where: { assignment_id: assignmentId, student_id: userId }, // 使用 assignment_id 和 student_id
    });

    const totalScore = submission?.total_score ?? null; // 获取总分

    console.log('作业总分:', totalScore); // 打印日志查看总分

    /** 3️⃣ 风险规则（根据规则计算风险评分） */
    let riskScore = 0;
    const riskReasons = [];

    // 如果停留时长小于 60 秒，认为风险较高
    if (totalStayTime < 60) {
      riskScore += 1;
      riskReasons.push('作业页面停留时间明显偏短');
    }

    // 如果总分低于 60，认为风险较高
    if (totalScore !== null && totalScore < 60) {
      riskScore += 1;
      riskReasons.push('最终得分偏低');
    }
    if (riskReasons.length === 0) {
    riskReasons.push('未检测到明显异常行为或成绩风险')
    }

    // 返回风险评分、相关指标和风险原因
    res.json({
      riskScore,                // 0 / 1 / 2
      indicators: {
        stayTime: totalStayTime,
        totalScore
      },
      reasons: riskReasons      // 风险评分的原因解释
    });

  } catch (err) {
    console.error('获取风险评分时出错:', err); // 打印错误信息
    res.status(500).json({
      message: 'Error fetching risk score',
      error: err.message
    });
  }
});

export default router;
