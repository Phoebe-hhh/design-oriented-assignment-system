import jwt from 'jsonwebtoken';

export const refreshAccessToken = (req, res) => {
  const refreshToken = req.body.refreshToken;

  if (!refreshToken) {
    return res.status(403).json({ message: 'Refresh token required' });
  }

  jwt.verify(refreshToken, 'your-refresh-secret-key', (err, decoded) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired refresh token' });
    }

    const accessToken = jwt.sign(
      { id: decoded.id, username: decoded.username, role: decoded.role },
      'your-secret-key', // 使用你的密钥
      { expiresIn: '3h' } // 设置新的有效期
    );

    res.json({ accessToken });
  });
};
