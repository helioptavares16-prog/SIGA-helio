const { Atividade, Inscricao } = require('../models');
const { Op } = require('sequelize');

const atividadeController = {
  listarAtividades: async (req, res) => {
    try {
      const atividades = await Atividade.findAll({
        where: { estado: 'Ativa' },
        order: [['data_inicio', 'ASC']]
      });
      res.render('atividades/lista', { atividades, user: req.session.user || null });
    } catch (error) {
      console.error(error);
      res.status(500).send('Erro ao carregar atividades');
    }
  },

  listarAtividadesGerir: async (req, res) => {
    try {
      const atividades = await Atividade.findAll({ order: [['createdAt', 'DESC']] });
      res.render('atividades/gerir', { atividades, user: req.session.user });
    } catch (error) {
      console.error(error);
      res.status(500).send('Erro ao carregar atividades');
    }
  },

  formCriar: (req, res) => {
    res.render('atividades/criar', { user: req.session.user });
  },

  criarAtividade: async (req, res) => {
    try {
      const { titulo, descricao, tipo, data_inicio, data_fim, local, vagas, valor_inscricao } = req.body;
      await Atividade.create({
        titulo, descricao, tipo, data_inicio, data_fim, local,
        vagas: parseInt(vagas),
        vagas_disponiveis: parseInt(vagas),
        valor_inscricao: parseFloat(valor_inscricao),
        estado: 'Rascunho',
        createdBy: req.session.user.id
      });
      res.redirect('/atividades/gerir');
    } catch (error) {
      console.error(error);
      res.status(500).send('Erro ao criar atividade');
    }
  },

  ativarAtividade: async (req, res) => {
    try {
      await Atividade.update({ estado: 'Ativa' }, { where: { id: req.params.id } });
      res.redirect('/atividades/gerir');
    } catch (error) {
      console.error(error);
      res.status(500).send('Erro ao ativar atividade');
    }
  },

  cancelarAtividade: async (req, res) => {
    try {
      await Atividade.update({ estado: 'Cancelada' }, { where: { id: req.params.id } });
      res.redirect('/atividades/gerir');
    } catch (error) {
      console.error(error);
      res.status(500).send('Erro ao cancelar atividade');
    }
  },

  mostrarInscricao: async (req, res) => {
    try {
      const atividade = await Atividade.findByPk(req.params.id);
      if (!atividade || atividade.estado !== 'Ativa') {
        return res.status(404).send('Atividade não disponível');
      }
      res.render('atividades/inscrever', { atividade, user: req.session.user });
    } catch (error) {
      console.error(error);
      res.status(500).send('Erro ao carregar formulário');
    }
  },

  submeterInscricao: async (req, res) => {
    try {
      const { atividade_id } = req.body;
      const associado_id = req.session.user.associado_id || req.session.user.id;
      const atividade = await Atividade.findByPk(atividade_id);
      
      if (!atividade) return res.status(404).send('Atividade não encontrada');

      const existente = await Inscricao.findOne({ where: { atividade_id, associado_id } });
      if (existente) return res.send('Já estás inscrito nesta atividade!');

      let estadoInscricao = 'Pendente';
      if (atividade.vagas_disponiveis <= 0) estadoInscricao = 'Lista de Espera';

      await Inscricao.create({ atividade_id, associado_id, estado: estadoInscricao });

      if (estadoInscricao === 'Pendente') {
        await Atividade.decrement('vagas_disponiveis', { where: { id: atividade_id } });
      }

      res.redirect('/atividades/minhas-inscricoes');
    } catch (error) {
      console.error(error);
      res.status(500).send('Erro ao submeter inscrição');
    }
  },

  listarInscricoesPendentes: async (req, res) => {
    try {
      const inscricoes = await Inscricao.findAll({
        where: { estado: 'Pendente' },
        include: [{ model: Atividade, attributes: ['titulo', 'tipo', 'data_inicio'] }],
        order: [['data_inscricao', 'ASC']]
      });
      res.render('atividades/inscricoes-pendentes', { inscricoes, user: req.session.user });
    } catch (error) {
      console.error(error);
      res.status(500).send('Erro ao carregar inscrições');
    }
  },

  aprovarInscricao: async (req, res) => {
    try {
      await Inscricao.update({
        estado: 'Aprovada',
        data_aprovacao: new Date(),
        aprovado_por: req.session.user.id
      }, { where: { id: req.params.id } });
      res.redirect('/atividades/inscricoes-pendentes');
    } catch (error) {
      console.error(error);
      res.status(500).send('Erro ao aprovar inscrição');
    }
  },

  rejeitarInscricao: async (req, res) => {
    try {
      const { id } = req.params;
      const { motivo } = req.body;
      const inscricao = await Inscricao.findByPk(id);
      
      await Inscricao.update({
        estado: 'Rejeitada',
        motivo_rejeicao: motivo,
        aprovado_por: req.session.user.id
      }, { where: { id } });

      if (inscricao.estado === 'Pendente') {
        await Atividade.increment('vagas_disponiveis', { where: { id: inscricao.atividade_id } });
      }

      res.redirect('/atividades/inscricoes-pendentes');
    } catch (error) {
      console.error(error);
      res.status(500).send('Erro ao rejeitar inscrição');
    }
  },

  minhasInscricoes: async (req, res) => {
    try {
      const associado_id = req.session.user.associado_id || req.session.user.id;
      const inscricoes = await Inscricao.findAll({
        where: { associado_id },
        include: [Atividade],
        order: [['data_inscricao', 'DESC']]
      });
      res.render('atividades/minhas-inscricoes', { inscricoes, user: req.session.user });
    } catch (error) {
      console.error(error);
      res.status(500).send('Erro ao carregar inscrições');
    }
  },

  atividadesVagasEsgotar: async () => {
    try {
      return await Atividade.findAll({
        where: { estado: 'Ativa', vagas_disponiveis: { [Op.lte]: 5 } }
      });
    } catch (error) {
      console.error(error);
      return [];
    }
  }
};

module.exports = atividadeController;
