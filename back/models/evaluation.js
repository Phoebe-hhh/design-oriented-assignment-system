import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js'; // 确保这个路径正确
import Course from './course.js';
import Assignment from './assignment.js';

const Evaluation = sequelize.define('Evaluation', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  assignment_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  self_score: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  peer_score: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  teacher_score: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  total_score: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('pending', 'completed'),
    defaultValue: 'pending'
  },
  course_id: { 
    type: DataTypes.INTEGER,
    allowNull: true
  },
}, {
  tableName: 'evaluation',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// 延迟关联 Evaluation 和 Criteriagroup 模型
Evaluation.associate = function(models) {
  Evaluation.belongsTo(Course, {
    foreignKey: 'course_id',
    as: 'course' // 别名，可以通过 Evaluation.getCourse() 访问关联的课程
  });
};

// Evaluation模型中的关联定义
Evaluation.associate = function(models) {
  Evaluation.belongsTo(models.Assignment, {
    foreignKey: 'assignment_id',
    as: 'assignment', // 添加别名
  });
};

export default Evaluation;
