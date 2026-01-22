import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

// 定义 BehaviorLog 模型，指定表名
class BehaviorLog extends Model {}

BehaviorLog.init(
  {
    userId: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
    },
    courseId: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: true,
    },
    assignmentId: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: true,
    },
    eventType: {
      type: DataTypes.STRING(64),
      allowNull: false,
    },
    eventData: {
      type: DataTypes.JSON,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'BehaviorLog',
    tableName: 'BehaviorLogs', // 确保表名与数据库一致
    timestamps: false, // 如果需要记录创建时间和更新时间
  }
);

export default BehaviorLog;
