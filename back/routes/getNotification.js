import express from 'express';
import Notifications from '../models/notification.js';
import { Op } from 'sequelize';

const router = express.Router();

// GET /api/notifications
router.get('/getNotification', async (req, res) => {
  try {
    // 从数据库中获取所有通知，按照创建时间降序排列
    const notifications = await Notifications.findAll({
      order: [['created_at', 'DESC']]
    });

    // 定义从浅到深的 5 个蓝色（可根据需要调整颜色）
    const blueShades = ["#E3F2FD", "#BBDEFB", "#90CAF9", "#64B5F6", "#42A5F5"];

    // 为每条通知添加 color 字段。如果通知数量超过 5，则循环使用这 5 种颜色
    const notificationsWithColor = notifications.map((notification, index) => {
        const date = new Date(notification.created_at);
        const formattedTimestamp = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  
        return {
          id: notification.id,
          user_id: notification.user_id,
          message: notification.message,
          timestamp: formattedTimestamp, // 格式化后的时间
          color: blueShades[index % blueShades.length] // 颜色循环
        };
      });
  

    res.json({ notifications: notificationsWithColor });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

export default router;
