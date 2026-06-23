const express = require('express');
const router = express.Router();
const atividadeController = require('../controllers/atividadeController');

const verificarAuth = (req, res, next) => {
  if (!req.session.user) return res.redirect('/login');
  next();
};

const verificarGestor = (req, res, next) => {
  if (!req.session.user || req.session.user.perfil !== 'Gestor de Atividades') {
    return res.status(403).send('Acesso negado');
  }
  next();
};

router.get('/atividades', atividadeController.listarAtividades);
router.get('/atividades/:id/inscrever', verificarAuth, atividadeController.mostrarInscricao);
router.post('/atividades/inscrever', verificarAuth, atividadeController.submeterInscricao);
router.get('/atividades/minhas-inscricoes', verificarAuth, atividadeController.minhasInscricoes);

router.get('/atividades/gerir', verificarGestor, atividadeController.listarAtividadesGerir);
router.get('/atividades/criar', verificarGestor, atividadeController.formCriar);
router.post('/atividades/criar', verificarGestor, atividadeController.criarAtividade);
router.post('/atividades/:id/ativar', verificarGestor, atividadeController.ativarAtividade);
router.post('/atividades/:id/cancelar', verificarGestor, atividadeController.cancelarAtividade);
router.get('/atividades/inscricoes-pendentes', verificarGestor, atividadeController.listarInscricoesPendentes);
router.post('/atividades/inscricoes/:id/aprovar', verificarGestor, atividadeController.aprovarInscricao);
router.post('/atividades/inscricoes/:id/rejeitar', verificarGestor, atividadeController.rejeitarInscricao);

module.exports = router;
