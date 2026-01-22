import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

// 定义 User 模型
const Notification = sequelize.define('Notification', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: true,  // 系统通知可能没有教师关联
        references: {
          model: 'Users',
          key: 'id',
        },
      },
      message: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
}, {
  timestamps: false, // 禁用自动添加 createdAt 和 updatedAt 字段
});

// 关联 User 和 Submission
Notification.associate = function(models) {
    Notification.belongsTo(models.Users, { foreignKey: 'user_id' });
};

export default Notification;
