const express  = require('express');
const { query, queryOne, queryInsert, queryRun } = require('../config/database');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

/* ── Listar ventas ── */
router.get('/', requireAuth, (req, res) => {
  const sales = query(
    `SELECT s.id, s.quantity, s.unit_price, s.total, s.created_at,
            p.name as product_name, p.code as product_code,
            u.username as seller_name
     FROM sales s
     JOIN products p ON s.product_id = p.id
     JOIN users    u ON s.user_id    = u.id
     ORDER BY s.created_at DESC`
  );

  const totals = queryOne(
    `SELECT COUNT(*) as count, COALESCE(SUM(total),0) as revenue FROM sales`
  );

  res.render('sales/index', {
    title: 'Ventas',
    page: 'sales',
    sales,
    totalSales:   totals ? totals.count   : 0,
    totalRevenue: totals ? totals.revenue : 0,
    flash: req.session.flash || null
  });
  delete req.session.flash;
});

/* ── Formulario nueva venta ── */
router.get('/new', requireAuth, (req, res) => {
  const products = query(
    'SELECT * FROM products WHERE stock > 0 ORDER BY name ASC'
  );

  res.render('sales/new', {
    title: 'Nueva venta',
    page: 'sales-new',
    products,
    error: null,
    formData: {}
  });
});

/* ── Registrar venta ── */
router.post('/', requireAuth, (req, res) => {
  const { product_id, quantity } = req.body;
  const qty = parseInt(quantity);

  if (!product_id || !qty || qty <= 0) {
    const products = query('SELECT * FROM products WHERE stock > 0 ORDER BY name ASC');
    return res.render('sales/new', {
      title: 'Nueva venta',
      page: 'sales-new',
      products,
      error: 'Selecciona un producto y una cantidad válida.',
      formData: req.body
    });
  }

  const product = queryOne('SELECT * FROM products WHERE id = ?', [product_id]);

  if (!product) {
    const products = query('SELECT * FROM products WHERE stock > 0 ORDER BY name ASC');
    return res.render('sales/new', {
      title: 'Nueva venta',
      page: 'sales-new',
      products,
      error: 'Producto no encontrado.',
      formData: req.body
    });
  }

  if (product.stock < qty) {
    const products = query('SELECT * FROM products WHERE stock > 0 ORDER BY name ASC');
    return res.render('sales/new', {
      title: 'Nueva venta',
      page: 'sales-new',
      products,
      error: `Stock insuficiente. Disponible: ${product.stock} unidades.`,
      formData: req.body
    });
  }

  const total = product.price * qty;

  queryInsert(
    'INSERT INTO sales (product_id, user_id, quantity, unit_price, total) VALUES (?,?,?,?,?)',
    [product.id, req.session.user.id, qty, product.price, total]
  );

  queryRun(
    `UPDATE products SET stock = stock - ?, updated_at = datetime('now') WHERE id = ?`,
    [qty, product.id]
  );

  req.session.flash = {
    type: 'success',
    msg: `Venta registrada: ${qty} x ${product.name} — Bs. ${total.toFixed(2)}`
  };
  res.redirect('/sales');
});

module.exports = router;
