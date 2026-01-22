import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/user.js';

const router = express.Router();

router.get('/api/getUserDetail/:id', async (req, res) => {
    try {
      const userId = req.params.id;
      console.log('Received userId:', userId); // 打印传入的参数
  
      const user = await User.findByPk(userId);
  
      console.log('User found:', user); // 打印查询结果
  
      if (user) {
        res.json({
          id: user.id,
          username: user.username,
          class_id:user.class_id
        });
      } else {
        console.log('User not found'); // 打印未找到用户的提示
        res.status(404).send('用户未找到');
      }
    } catch (error) {
      console.error('Error occurred:', error); // 打印详细的错误信息
      res.status(500).json({ message: '服务器错误', error: error.message }); // 返回具体的错误信息
    }
  });
export default router;
