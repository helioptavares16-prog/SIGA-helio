const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Inscricao = sequelize.define('Inscricao', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  atividade_id: { type: DataTypes.INTEGER, allowNull: false },
  associado_id: { type: DataTypes.INTEGER, allowNull: false },
  data_inscricao: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  estado: { type: DataTypes.ENUM('Pendente', 'Aprovada', 'Rejeitada', 'Cancelada', 'Lista de Espera'), defaultValue: 'Pendente' },
  data_aprovacao: { type: DataTypes.DATE, allowNull: true },
  aprovado_por: { type: DataTypes.INTEGER, allowNull: true },
  motivo_rejeicao: { type: DataTypes.TEXT, allowNull: true },
  pagamento_id: { type: DataTypes.INTEGER, allowNull: true }
}, { tableName: 'inscricoes', timestamps: true });

module.exports = Inscricao;
