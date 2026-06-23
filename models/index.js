const sequelize = require('../config/database');
const Atividade = require('./Atividade');
const Inscricao = require('./Inscricao');

Atividade.hasMany(Inscricao, { foreignKey: 'atividade_id' });
Inscricao.belongsTo(Atividade, { foreignKey: 'atividade_id' });

module.exports = { sequelize, Atividade, Inscricao };
