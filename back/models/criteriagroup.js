import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

// 定义 criteriagroup 模型，指定表名
const Criteriagroup = sequelize.define('criteriagroup', {
    title: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    criteria_ids: {
        type: DataTypes.JSON,
        allowNull: false,
    },
    teacher_id: {  
        type: DataTypes.INTEGER,  
        allowNull: true,  
    },
}, {
    tableName: 'criteriagroup', 
    timestamps: false, 
});

// 延迟关联 Assignment 模型
Criteriagroup.associate = function(models) {
    Criteriagroup.hasMany(models.Assignment, {
        foreignKey: 'criteriagroup_id', // 这个外键会引用 assignments 表中的 criteriagroup_id
        onDelete: 'SET NULL',
    });
};

export default Criteriagroup;