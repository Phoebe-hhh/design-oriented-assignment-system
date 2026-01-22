import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import Evaluation from './evaluation.js';  // 引入 Evaluation 模型

const Assignment = sequelize.define('Assignment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  title: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  start_date: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  due_date: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  created_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
  course_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'Courses', // 外键，引用 Courses 表
      key: 'id',
    },
    onDelete: 'SET NULL',
  },
  grading_methods: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  grading_percentage: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  attachments: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  criteriagroup_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'Criteriagroups', // 外键，引用 Criteriagroups 表
      key: 'id',
    },
    onDelete: 'SET NULL',
  },
}, {
  timestamps: false,
  tableName: 'assignments',
});

// 延迟关联 Evaluation 和 Criteriagroup 模型
Assignment.associate = function(models) {
  // 关联 Criteriagroup
  Assignment.belongsTo(models.Criteriagroup, {
    foreignKey: 'criteriagroup_id',
    onDelete: 'SET NULL',
  });
};
// Assignment模型中的关联定义
Assignment.associate = function(models) {
  Assignment.hasMany(models.Evaluation, {
    foreignKey: 'assignment_id',
    as: 'evaluations', // 添加别名
    onDelete: 'CASCADE',
  });
};

export default Assignment;
