import express from 'express';
import db from '../../config/database.js';
import Criteriagroup from '../../models/criteriagroup.js';
import EvaluationCriteria from '../../models/evaluationCriteria.js';
import { Op } from 'sequelize';

const router = express.Router();

// 获取所有评价标准组及其对应的评价标准
// 添加一个新的标准组
router.post('/insertCriteriaGroup', async (req, res) => {
  const { title, description, criteria_ids, teacher_id} = req.body;

  try {
    // 检查必需的字段是否都存在
    if (!teacher_id) {
      return res.status(400).json({ message: '教师 ID 是必需的' });
    }
    
    // 检查数据库中是否已经存在该标题
    const existingGroup = await Criteriagroup.findOne({
      where: { title: title },
      teacher_id: teacher_id,  // 根据教师 ID 查找
    });

    if (existingGroup) {
      return res.status(400).json({ message: '该标准组名称已存在！' });
    }

    // 插入新的标准组
    const newGroup = await Criteriagroup.create({
      title,
      description,
      criteria_ids,
      teacher_id,  // 保存教师 ID
    });

    res.status(201).json({
      message: '标准组创建成功',
      data: newGroup,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '服务器错误' });
  }
});


export default router;
