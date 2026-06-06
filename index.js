require('dotenv').config();
const express         = require('express');
const session         = require('express-session');
const morgan          = require('morgan');
const path            = require('path');
const expressLayouts  = require('express-ejs-layouts');
const { initDb }      = require('./config/database');
const { setUser }     = require('./middleware/auth');

async function main() {
  await initDb();

  const app = express();

  app.use(morgan('dev'));
  app.use(express.urlencoded({ extended: true }));
  app.use(express.static(path.join(__dirname, '..', 'public')));

  app.use(session({
    secret: process.env.SESSION_SECRET || 'farmabol_secret_key_2026',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 8 * 60 * 60 * 1000 }
  }));

  app.use(setUser);

  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, 'views'));
  app.use(expressLayouts);
  app.set('layout', 'layouts/main');

  app.get('/', (req, res) => res.redirect('/dashboard'));

  app.use('/',          require('./routes/auth'));
  app.use('/dashboard', require('./routes/dashboard'));
  app.use('/products',  require('./routes/products'));
  app.use('/sales',     require('./routes/sales'));

  app.use((req, res) => {
    res.status(404).render('error', { message: 'Página no encontrada.', layout: false });
  });

  app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
    console.error('ERROR:', err.stack || err.message || err);
    res.status(500).render('error', { message: 'Error interno del servidor.', layout: false });
  });

  const PORT = process.env.PORT || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Farmabol corriendo en http://0.0.0.0:${PORT}`);
  });
}

main().catch(err => {
  console.error('Error al iniciar:', err);
  process.exit(1);
});
