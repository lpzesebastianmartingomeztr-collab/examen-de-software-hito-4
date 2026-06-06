const express  = require('express');
const { query, queryOne } = require('../config/database');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, (req, res) => {
  const lowStock = query(
    'SELECT * FROM products WHERE stock < 5 ORDER BY stock ASC'
  );

  const todaySales = queryOne(
    `SELECT COUNT(*) as count, COALESCE(SUM(total),0) as revenue
     FROM sales
     WHERE date(created_at) = date('now')`
  );

  const monthRevenue = queryOne(
    `SELECT COALESCE(SUM(total),0) as revenue
     FROM sales
     WHERE strftime('%Y-%m', created_at) = strftime('%Y-%m', 'now')`
  );

  const totalProducts = queryOne('SELECT COUNT(*) as count FROM products');

  const recentSales = query(
    `SELECT s.id, s.quantity, s.total, s.created_at,
            p.name as product_name,
            u.username as seller_name
     FROM sales s
     JOIN products p ON s.product_id = p.id
     JOIN users    u ON s.user_id    = u.id
     ORDER BY s.created_at DESC
     LIMIT 10`
  );

  res.render('dashboard/index', {
    title: 'Dashboard',
    page: 'dashboard',
    lowStockProducts: lowStock,
    todaySales:    todaySales  ? todaySales.count   : 0,
    todayRevenue:  todaySales  ? todaySales.revenue  : 0,
    monthRevenue:  monthRevenue ? monthRevenue.revenue : 0,
    totalProducts: totalProducts ? totalProducts.count : 0,
    recentSales
  });
});

module.exports = router;
