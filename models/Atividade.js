const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Atividade = sequelize.define('Atividade', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  titulo: { type: DataTypes.STRING(200), allowNull: false },
  descricao: { type: DataTypes.TEXT, allowNull: true },
  tipo: { type: DataTypes.ENUM('Conferência', 'Workshop', 'Formação', 'Transferência de Tecnologia'), allowNull: false },
  data_inicio: { type: DataTypes.DATE, allowNull: false },
  data_fim: { type: DataTypes.DATE, allowNull: false },
  local: { type: DataTypes.STRING(200), allowNull: true },
  vagas: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  vagas_disponiveis: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  valor_inscricao: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0.00 },
  estado: { type: DataTypes.ENUM('Rascunho', 'Ativa', 'Em Curso', 'Concluída', 'Cancelada'), defaultValue: 'Rascunho' },
  imagem: { type: DataTypes.STRING(255), allowNull: true },
  createdBy: { type: DataTypes.INTEGER, allowNull: false }
}, { tableName: 'atividades', timestamps: true });

module.exports = Atividade;
