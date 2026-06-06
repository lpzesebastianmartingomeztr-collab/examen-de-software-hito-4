require('dotenv').config();
const bcrypt = require('bcryptjs');
const { initDb, queryOne, queryInsert } = require('./config/database');

async function seed() {
  await initDb();
  console.log('Sembrando datos...');

  const users = [
    { username: 'admin',     email: 'admin@farmabol.com',     password: 'Admin123!', role: 'ADMIN' },
    { username: 'vendedor1', email: 'vendedor1@farmabol.com', password: 'Vende123!', role: 'VENDEDOR' },
  ];

  const products = [
    { code: 'PARA-001', name: 'Paracetamol 500mg',  price: 5.50,  stock: 100, lab: 'INTI' },
    { code: 'IBU-001',  name: 'Ibuprofeno 400mg',   price: 8.00,  stock: 3,   lab: 'BAGO' },
    { code: 'AMO-001',  name: 'Amoxicilina 500mg',  price: 15.00, stock: 50,  lab: 'COFAR' },
    { code: 'VIT-001',  name: 'Vitamina C 1000mg',  price: 12.00, stock: 2,   lab: 'INTI' },
    { code: 'DEX-001',  name: 'Dexametasona 4mg',   price: 6.50,  stock: 30,  lab: 'BAGO' },
    { code: 'OME-001',  name: 'Omeprazol 20mg',     price: 9.00,  stock: 4,   lab: 'COFAR' },
    { code: 'LOR-001',  name: 'Loratadina 10mg',    price: 7.50,  stock: 25,  lab: 'INTI' },
    { code: 'ASA-001',  name: 'Aspirina 100mg',     price: 3.00,  stock: 1,   lab: 'BAYER' },
  ];

  for (const u of users) {
    const existing = queryOne('SELECT id FROM users WHERE email = ?', [u.email]);
    if (!existing) {
      const hash = bcrypt.hashSync(u.password, 10);
      queryInsert(
        'INSERT INTO users (username, email, password, role) VALUES (?,?,?,?)',
        [u.username, u.email, hash, u.role]
      );
      console.log(`  Usuario creado: ${u.email}`);
    }
  }

  for (const p of products) {
    const existing = queryOne('SELECT id FROM products WHERE code = ?', [p.code]);
    if (!existing) {
      queryInsert(
        'INSERT INTO products (code, name, price, stock, laboratory) VALUES (?,?,?,?,?)',
        [p.code, p.name, p.price, p.stock, p.lab]
      );
      console.log(`  Producto creado: ${p.name}`);
    }
  }

  const cu = queryOne('SELECT COUNT(*) as count FROM users');
  const cp = queryOne('SELECT COUNT(*) as count FROM products');
  console.log(`\nResumen — Usuarios: ${cu.count}, Productos: ${cp.count}`);
  console.log('Seed completado exitosamente.');
  process.exit(0);
}

seed().catch(err => {
  console.error('Error en seed:', err);
  process.exit(1);
});
