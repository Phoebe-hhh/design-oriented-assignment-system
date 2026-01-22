import express from 'express';
import ScoreSubmission from '../models/scoresubmission.js';
import Submission from '../models/submission.js';
import Evaluation from '../models/evaluation.js';
import Assignment from '../models/assignment.js';

const router = express.Router();

/** 提交评分 */
router.post('/submitGrade', async (req, res) => {
  console.log("收到的请求体：", req.body);

  const {
    assignmentId,
    userId,
    scorerId,
    scoreType,
    score,
    comment,
    criteriaFeedback
  } = req.body;

  // 验证请求参数是否完整
  if (!assignmentId || !userId || !scorerId || !scoreType || !score) {
    return res.status(400).json({ error: '请求参数不完整' });
  }

  try {
    // 检查提交记录是否存在
    const submission = await Submission.findOne({
      where: { assignment_id: assignmentId, student_id: userId }
    });
    if (!submission) {
      return res.status(404).json({ error: '提交记录未找到' });
    }

    // 在 ScoreSubmission 表中创建评分记录
    const newScore = await ScoreSubmission.create({
      assignment_id: assignmentId,
      student_id: userId,
      scorer_id: scorerId,
      score_type: scoreType,
      score: score,
      comment: comment || null,
      criteria_feedback: criteriaFeedback  // 存储 JSON 格式的评价组和标准反馈
    });

    // -------------------------------
    // 更新 evaluation 表的逻辑
    // -------------------------------
    // 查询当前作业与学生对应的 evaluation 记录
    let evaluation = await Evaluation.findOne({
      where: { assignment_id: assignmentId, user_id: userId }
    });
    const assignment = await Assignment.findByPk(assignmentId);
    if (!evaluation) {
      // 若不存在，则创建一条新的记录，并把当前评分字段赋值
      evaluation = await Evaluation.create({
        assignment_id: assignmentId,
        course_id: assignment.course_id,  // 添加课程ID
        user_id: userId,
        self_score: scoreType === 'self' ? score : null,
        peer_score: scoreType === 'peer' ? score : null,
        teacher_score: scoreType === 'teacher' ? score : null,
        total_score: null,  // 后续计算
        status: 'pending'
      });
    } else {
      // 若记录已存在，则根据评分类型更新对应的字段
      if (scoreType === 'self') {
        evaluation.self_score = score;
      } else if (scoreType === 'peer') {
        evaluation.peer_score = score;
      } else if (scoreType === 'teacher') {
        evaluation.teacher_score = score;
      }
      await evaluation.save();
    }

    // 获取作业信息，读取评分占比（假设 grading_percentage 字段为 JSON 格式）
    // const assignment = await Assignment.findByPk(assignmentId);
    if (!assignment) {
      return res.status(404).json({ error: '作业未找到' });
    }

    // 读取评分比例，支持中英文 key
    const percentages = assignment.grading_percentage || {};
    const selfPercentage = percentages['self'] || percentages.self || 0;
    const peerPercentage = percentages['peer'] || percentages.peer || 0;
    const teacherPercentage = percentages['teacher'] || percentages.teacher || 0;

    // 将各项分数转换为数值，若为空则视为 0
    const selfScore = parseFloat(evaluation.self_score) || 0;
    const peerScore = parseFloat(evaluation.peer_score) || 0;
    const teacherScore = parseFloat(evaluation.teacher_score) || 0;

    // 计算总分：各部分分数按比例加权求和
    const totalScore =
      selfScore * (selfPercentage / 100) +
      peerScore * (peerPercentage / 100) +
      teacherScore * (teacherPercentage / 100);

    evaluation.total_score = totalScore;

    // -------------------------------
    // 只有当所有需要的评分都不为空时，才标记为 completed
    // 如果该作业的某种评分占比 > 0，则表示需要该评分，否则可不计
    // -------------------------------
    let allScoresDone = true;
    if (selfPercentage > 0 && evaluation.self_score == null) {
      allScoresDone = false;
    }
    if (peerPercentage > 0 && evaluation.peer_score == null) {
      allScoresDone = false;
    }
    if (teacherPercentage > 0 && evaluation.teacher_score == null) {
      allScoresDone = false;
    }

    // 如果所有需要的评分都已打分，则设为 completed，否则 pending
    evaluation.status = allScoresDone ? 'completed' : 'pending';
    await evaluation.save();

    res.json({
      message: '评分提交成功',
      data: newScore
    });
  } catch (error) {
    console.error('评分提交失败:', error);
    res.status(500).json({ error: '评分提交失败，请稍后重试' });
  }
});

export default router;
