import jwt from 'jsonwebtoken';
import User from '../models/user.js'; // 导入 User 模型


export function verifyToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  const refreshToken = localStorage.getItem('refreshToken'); // 获取存储的 refreshToken

  if (!token) {
    return res.status(403).json({ message: 'Token required' });
  }

  jwt.verify(token, 'your-secret-key', (err, decoded) => {
    if (err) {
      return res.status(401).json({ message: 'Invalid token' });
    }
    req.user = decoded;
    next();
  });
}


// 登录验证逻辑
export const login = async (req, res) => {
  const { username, password, userRole } = req.body;

  try {
    // 通过 Sequelize 查询数据库中的用户
    const user = await User.findOne({ where: { username } });

    if (user) {
      // 验证密码
      if (user.password === password) {
        // 校验角色是否匹配
        if (user.role === userRole) {
          // 生成 JWT Token
          const token = jwt.sign(
            { id: user.id, username: user.username, role: user.role },
            'your-secret-key', // 用你自己的密钥替代 'your-secret-key'
            { expiresIn: '24h' } // Token 过期时间
          );
          

          // 返回成功信息和 token
          return res.json({
            message: 'Login successful',
            userRole: user.role,
            username:user.username,
            token: token,
            
          });
          
          
        } else {
          return res.status(403).json({ error: 'Role mismatch' });
        }
      } else {
        return res.status(401).json({ error: 'Invalid credentials' });
      }
    } else {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
};
