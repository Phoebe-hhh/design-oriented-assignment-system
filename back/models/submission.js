// submission.js
import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import User from './user.js';
import Assignment from './assignment.js';

const Submission = sequelize.define('Submission', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    assignment_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Assignment,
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
    submission_date: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
    content: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    attachments:{
        type: DataTypes.JSON,
        allowNull: true,
    }
}, {
    tableName: 'submissions',
    timestamps: false
});

// 关联用户与提交
Submission.belongsTo(User, { foreignKey: 'student_id', as: 'User' });

export default Submission;
