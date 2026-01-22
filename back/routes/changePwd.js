import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/user.js';

const router = express.Router();

router.post('/changePwd', async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Token is required' });
  }

  try {
    const decoded = jwt.verify(token, 'your-secret-key'); // 请替换为实际密钥
    const userId = decoded.id;

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    console.log("currentPwd:", currentPassword);
    console.log("newPwd:", newPassword);
    console.log("user.pwd:", user.password);

    // 对比前对输入的密码和数据库中的密码进行 trim，确保没有额外空格
    const passwordMatch = currentPassword.trim() === user.password.trim();
    console.log("passwordMatch:", passwordMatch);
    
    if (!passwordMatch) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    // 直接将新密码保存为明文（不进行哈希）
    user.password = newPassword;
    await user.save();
    // 修改密码成功后返回响应时
    return res.status(200).json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    console.error('Error during password change:', error);
    return res.status(500).json({ message: 'Server error', error: error.toString() });
  }
});

export default router;
