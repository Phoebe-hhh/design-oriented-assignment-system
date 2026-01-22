//课程表
import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

// 定义 Course 模型
const Course = sequelize.define('Course', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  teacher_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'Users', // 外键，引用 Users 表
      key: 'id',
    },
    onDelete: 'SET NULL',
  },
  created_at: {
    type: DataTypes.DATE, // 使用 Sequelize 的 DataTypes.DATE
    allowNull: false,
    defaultValue: DataTypes.NOW, // 默认当前时间
  },
  info: {
    type: DataTypes.JSON,
    allowNull: true,
  },
}, {
  timestamps: false, // 禁用 Sequelize 自动添加的 `createdAt` 和 `updatedAt`
  tableName: 'courses', // 指定表名
});

export default Course;
