function setUser(req, res, next) {
  res.locals.user = req.session.user || null;
  next();
}

function requireAuth(req, res, next) {
  if (!req.session.user) {
    return res.redirect('/login');
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.session.user) {
    return res.redirect('/login');
  }
  if (req.session.user.role !== 'ADMIN') {
    return res.status(403).render('error', {
      message: 'Acceso denegado. Solo administradores.',
      layout: false
    });
  }
  next();
}

module.exports = { setUser, requireAuth, requireAdmin };
