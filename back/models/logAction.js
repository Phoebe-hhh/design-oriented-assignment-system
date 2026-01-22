import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';
import Assignment from './assignment.js';
import User from './user.js';
// models/LogAction.js
const LogAction = sequelize.define('LogAction', {
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'Users',
            key: 'id'
        }
    },
    assignment_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'Assignments',
            key: 'id'
        }
    },
    action_type: {
        type: DataTypes.ENUM('view_assignment', 'edit_log', 
            'submit_assignment', 'submit_log', 'other'),
        allowNull: false
    },
    timestamp: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
    details: {
        type: DataTypes.TEXT,
        allowNull: true
    }
},{
    tableName:'logactions',
    timestamps:false
});

LogAction.associate = function(models) {
    LogAction.belongsTo(models.User, { foreignKey: 'user_id' });
    LogAction.belongsTo(models.Assignment, { foreignKey: 'assignment_id' });
};

export default LogAction;

