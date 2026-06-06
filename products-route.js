const express  = require('express');
const { query, queryOne, queryInsert, queryRun } = require('../config/database');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

/* ── Listar ── */
router.get('/', requireAuth, (req, res) => {
  const search = req.query.q || '';
  let products;

  if (search) {
    products = query(
      `SELECT * FROM products
       WHERE name LIKE ? OR code LIKE ? OR laboratory LIKE ?
       ORDER BY name ASC`,
      [`%${search}%`, `%${search}%`, `%${search}%`]
    );
  } else {
    products = query('SELECT * FROM products ORDER BY name ASC');
  }

  res.render('products/index', {
    title: 'Productos',
    page: 'products',
    products,
    search,
    flash: req.session.flash || null
  });
  delete req.session.flash;
});

/* ── Formulario nuevo ── */
router.get('/new', requireAdmin, (req, res) => {
  res.render('products/form', {
    title: 'Nuevo producto',
    page: 'products-new',
    product: null,
    error: null
  });
});

/* ── Crear ── */
router.post('/', requireAdmin, (req, res) => {
  const { code, name, price, stock, laboratory } = req.body;

  if (!code || !name || !price) {
    return res.render('products/form', {
      title: 'Nuevo producto',
      page: 'products-new',
      product: req.body,
      error: 'Código, nombre y precio son obligatorios.'
    });
  }

  const existing = queryOne('SELECT id FROM products WHERE code = ?', [code.trim()]);
  if (existing) {
    return res.render('products/form', {
      title: 'Nuevo producto',
      page: 'products-new',
      product: req.body,
      error: `El código "${code}" ya existe.`
    });
  }

  queryInsert(
    'INSERT INTO products (code, name, price, stock, laboratory) VALUES (?,?,?,?,?)',
    [code.trim(), name.trim(), parseFloat(price), parseInt(stock) || 0, (laboratory || '').trim()]
  );

  req.session.flash = { type: 'success', msg: `Producto "${name}" creado correctamente.` };
  res.redirect('/products');
});

/* ── Formulario editar ── */
router.get('/:id/edit', requireAdmin, (req, res) => {
  const product = queryOne('SELECT * FROM products WHERE id = ?', [req.params.id]);
  if (!product) return res.status(404).render('error', { message: 'Producto no encontrado.', layout: false });

  res.render('products/form', {
    title: 'Editar producto',
    page: 'products',
    product,
    error: null
  });
});

/* ── Actualizar ── */
router.post('/:id/edit', requireAdmin, (req, res) => {
  const { code, name, price, stock, laboratory } = req.body;
  const { id } = req.params;

  if (!code || !name || !price) {
    const product = queryOne('SELECT * FROM products WHERE id = ?', [id]);
    return res.render('products/form', {
      title: 'Editar producto',
      page: 'products',
      product: { ...product, ...req.body, id },
      error: 'Código, nombre y precio son obligatorios.'
    });
  }

  queryRun(
    `UPDATE products
     SET code=?, name=?, price=?, stock=?, laboratory=?, updated_at=datetime('now')
     WHERE id=?`,
    [code.trim(), name.trim(), parseFloat(price), parseInt(stock) || 0, (laboratory || '').trim(), id]
  );

  req.session.flash = { type: 'success', msg: `Producto "${name}" actualizado.` };
  res.redirect('/products');
});

/* ── Eliminar ── */
router.post('/:id/delete', requireAdmin, (req, res) => {
  const product = queryOne('SELECT name FROM products WHERE id = ?', [req.params.id]);
  if (!product) return res.redirect('/products');

  const hasSales = queryOne('SELECT id FROM sales WHERE product_id = ?', [req.params.id]);
  if (hasSales) {
    req.session.flash = { type: 'danger', msg: `No se puede eliminar "${product.name}": tiene ventas registradas.` };
    return res.redirect('/products');
  }

  queryRun('DELETE FROM products WHERE id = ?', [req.params.id]);
  req.session.flash = { type: 'success', msg: `Producto "${product.name}" eliminado.` };
  res.redirect('/products');
});

module.exports = router;
