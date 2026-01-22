// 在 models/Review.js 中
import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';
import ReviewFlag from './ReviewFlag.js';  // 确保引入 ReviewFlag.js

class Review extends Model {}

Review.init(
  {
    submissionId: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
    },
    reviewerId: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
    },
    scores: {
      type: DataTypes.JSON,
      allowNull: false,
    },
    comments: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'Review',
    tableName: 'Reviews',  // 确保表名与数据库一致
    timestamps: true,
  }
);

// 关联 Review 与 ReviewFlag
Review.hasMany(ReviewFlag, {
  foreignKey: 'reviewId',
  onDelete: 'CASCADE',  // 如果 review 被删除，相关的复核标记也会被删除
});

export default Review;
