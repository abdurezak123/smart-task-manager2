const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User');

const Task = sequelize.define('Task', {
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: {
        msg: "Task title is required"
      },
      len: {
        args: [1, 100],
        msg: "Title cannot be more than 100 characters"
      }
    }
  },
  description: {
    type: DataTypes.STRING,
    validate: {
      len: {
        args: [0, 500],
        msg: "Description cannot be more than 500 characters"
      }
    }
  },
  category: {
    type: DataTypes.ENUM('work', 'study', 'personal'),
    allowNull: false,
    defaultValue: 'personal'
  },
  priority: {
    type: DataTypes.ENUM('low', 'medium', 'high'),
    defaultValue: 'medium'
  },
  isCompleted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  dueDate: {
    type: DataTypes.DATE
  }
});

User.hasMany(Task);
Task.belongsTo(User);

module.exports = Task;