import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

class ReviewFlag extends Model {}

ReviewFlag.init(
  {
    reviewId: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
    },
    flagType: {
      type: DataTypes.STRING(64),
      allowNull: false,
    },
    payload: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    resolved: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  {
    sequelize,
    modelName: 'ReviewFlag',
    tableName: 'ReviewFlags',  // 确保表名与数据库一致
    timestamps: true,
  }
);

export default ReviewFlag;
