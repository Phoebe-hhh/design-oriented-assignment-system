import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';
import User from './user.js';  // User 模型
import Assignment from './assignment.js';  // 确保导入 Assignment 模型


const ScoreSubmission = sequelize.define('ScoreSubmission', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    assignment_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Assignment,  // 引用 Assignment 模型
            key: 'id'
        }
    },
    student_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: User,
            key: 'id'
        }
    },
    comment:{
        type:DataTypes.TEXT,
        allowNull:true
    },
    score: {
        type: DataTypes.FLOAT,
        allowNull: false
    },
    created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
    scorer_id: {
        type: DataTypes.INTEGER,
        allowNull: false 
    },
    score_type: {
        type: DataTypes.ENUM('Self-assessment', 'Peer-assessment', 'Teacher-assessment'),
        allowNull: false  // 确保不能为空
    },
    criteria_feedback: {
        type: DataTypes.JSON,
        allowNull: true
    }
  
}, {
    tableName: 'scoresubmissions',
    timestamps: false
});

export default ScoreSubmission;
