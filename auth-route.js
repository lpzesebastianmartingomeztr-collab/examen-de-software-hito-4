const express  = require('express');
const bcrypt   = require('bcryptjs');
const { queryOne } = require('../config/database');

const router = express.Router();

router.get('/login', (req, res) => {
  if (req.session.user) return res.redirect('/dashboard');
  res.render('auth/login', { layout: false, error: null, title: 'Iniciar sesión' });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.render('auth/login', {
      layout: false, error: 'Completa todos los campos.', title: 'Iniciar sesión'
    });
  }

  const user = queryOne('SELECT * FROM users WHERE email = ?', [email.trim().toLowerCase()]);

  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.render('auth/login', {
      layout: false, error: 'Credenciales incorrectas.', title: 'Iniciar sesión'
    });
  }

  req.session.user = { id: user.id, username: user.username, email: user.email, role: user.role };
  res.redirect('/dashboard');
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/login'));
});

module.exports = router;
