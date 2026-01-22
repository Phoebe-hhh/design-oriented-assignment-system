import express from 'express';
import Criteriagroup from '../../models/criteriagroup.js';

const router = express.Router();

// 删除评价组
router.delete('/deleteCriteriaGroup', async (req, res) => {
  try {
    const { id } = req.body;

    // 查找是否存在该评价组，且该评价组属于指定教师
    const criteriaGroup = await Criteriagroup.findOne({
      where: {
        id: id,  // 根据 id 查找
      },
    });

    if (!criteriaGroup) {
      return res.status(404).json({ message: '未找到对应的评价组或该评价组不属于指定教师' });
    }

    // 删除该评价组
    await criteriaGroup.destroy();

    res.json({ message: '评价组删除成功' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '服务器错误' });
  }
});

export default router;
