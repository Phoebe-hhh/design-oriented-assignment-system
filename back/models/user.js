import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

// 定义 User 模型
const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  username: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
  password: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  role: {
    type: DataTypes.ENUM('student', 'teacher'),
    allowNull: false,
  },
  class_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'users', // 外键引用的是同一张 Users 表
      key: 'id',
    },
    onDelete: 'SET NULL',
  },
}, {
  timestamps: false, // 禁用自动添加 createdAt 和 updatedAt 字段
});

// 关联 User 和 Submission
User.associate = models => {
    User.hasMany(models.Submission, { foreignKey: 'student_id', as: 'Submissions' });
};


export default User;
