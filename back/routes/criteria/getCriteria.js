import express from 'express';
import db from '../../config/database.js';
import Criteriagroup from '../../models/criteriagroup.js';
import EvaluationCriteria from '../../models/evaluationCriteria.js';
import { Op } from 'sequelize';

const router = express.Router();

router.get('/getCriteria', async (req, res) => {
  try {
    const teacherId = req.query.teacher_id;  
    const groupId = req.query.group_id;

    let criteriagroups;

    // 如果传递了 group_id，则直接根据 group_id 查询
    if (groupId) {
      criteriagroups = await Criteriagroup.findAll({
        where: {
          id: groupId
        }
      });

      if (criteriagroups.length === 0) {
        return res.status(404).json({ message: "未找到对应的评价标准组" });
      }
    } else {
      // 如果没有 group_id，则要求必须传 teacher_id
      if (!teacherId) {
        return res.status(400).json({ message: "缺少教师 ID" });
      }

      // 根据 teacher_id 查询
      criteriagroups = await Criteriagroup.findAll({
        where: { teacher_id: teacherId }
      });

      if (criteriagroups.length === 0) {
        return res.status(404).json({ message: "未找到该教师的评价标准组" });
      }
    }

    // 查找对应的 EvaluationCriteria 信息
    const results = await Promise.all(
      criteriagroups.map(async (group) => {
        const criteriaIds = group.criteria_ids;
        const criteria = await EvaluationCriteria.findAll({
          where: {
            id: { [Op.in]: criteriaIds }
          }
        });
        return {
          ...group.toJSON(),
          criteria
        };
      })
    );

    res.json(results);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '服务器错误' });
  }
});

export default router;
