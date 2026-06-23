const express = require('express');
const session = require('express-session');
const path = require('path');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(session({
  secret: 'siga_secret_temp',
  resave: false,
  saveUninitialized: false
}));

// Mock utilizador para testes
app.use((req, res, next) => {
  if (!req.session.user) {
    req.session.user = {
      id: 1,
      nome: 'Gestor Teste',
      perfil: 'Gestor de Atividades',
      associado_id: 1
    };
  }
  next();
});

app.use('/', require('./routes/atividades'));

app.get('/', (req, res) => res.redirect('/atividades'));

const { sequelize } = require('./models');

sequelize.sync({ alter: true }).then(() => {
  console.log('Base de dados sincronizada');
  app.listen(3000, () => {
    console.log('SIGA running on http://localhost:3000');
  });
}).catch(err => {
  console.error('Erro ao sincronizar BD:', err);
});
