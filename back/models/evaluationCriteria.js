import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

// 定义 EvaluationCriteria 模型
const EvaluationCriteria = sequelize.define('EvaluationCriteria', {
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
    },
}, {
    timestamps: false, // 禁用自动添加 createdAt 和 updatedAt 字段

});

export default EvaluationCriteria;
