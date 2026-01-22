import express from 'express';
import Course from '../models/course.js';
import Notifications from '../models/notification.js';
import Assignment from '../models/assignment.js';
import User from '../models/user.js';
import { Op } from 'sequelize';
const router = express.Router();

export const sendSystemNotifications = async (req, res) => {
  // 当前时间
  const currentDate = new Date();
  // 24小时后的时间
  const twentyFourHoursLater = new Date(currentDate);
  twentyFourHoursLater.setHours(twentyFourHoursLater.getHours() + 24);

  try {
    // 获取所有在当前时间和24小时内到期的作业
    const assignments = await Assignment.findAll({
      where: {
        due_date: {
          [Op.between]: [currentDate, twentyFourHoursLater]
        }
      }
    });

    // 对满足条件的每一条作业创建系统通知
    for (let assignment of assignments) {
      // 拼接通知消息
      const message = `提醒：作业 ${assignment.title} 即将到期，请注意提交！`;

      // 检查是否已存在该作业的通知（通过消息内容模糊匹配）
      const existingNotification = await Notifications.findOne({
        where: {
          user_id: 100, // 系统通知
          message: {
            [Op.like]: `%作业 ${assignment.title} 即将到期%`
          }
        }
      });

      // 如果已存在，则跳过
      if (existingNotification) continue;

      // 创建通知
      await Notifications.create({
        user_id: 100,
        message,
      });
    }

    res.status(200).json({ message: '系统通知发送成功' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
};
