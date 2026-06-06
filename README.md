# Farmabol — Sistema de Control de Inventarios y Ventas

Sistema web para **Farmacias Bolivianas Unidas (FARMABOL)**, cadena con 12 sucursales. Gestión de productos, registro de ventas con descuento automático de stock, y dashboard en tiempo real.

## Stack Tecnológico

| Capa | Tecnología |
|------|-----------|
| Backend | Node.js + Express 4 |
| Base de datos | SQLite vía sql.js (archivo `data/farmabol.db`) |
| Frontend | EJS + CSS propio (sin Bootstrap) |
| Autenticación | express-session + bcryptjs |
| Logging | morgan |
| Linting | ESLint 8 |

## Arquitectura — MVC Monolítica

**Justificación:** Para una cadena con 12 sucursales y un dominio acotado (inventarios + ventas), la arquitectura monolítica MVC ofrece:
- Despliegue simple en una sola instancia (Render free tier)
- Sin latencia de red entre capas
- Mantenimiento centralizado por un equipo pequeño
- Escalado vertical suficiente para el volumen proyectado

Estructura:
```
src/
├── config/
│   └── database.js     ← Capa de datos (sql.js + persistencia en archivo)
├── middleware/
│   └── auth.js         ← Guards de autenticación y roles
├── routes/             ← Controladores (C en MVC)
│   ├── auth.js
│   ├── dashboard.js
│   ├── products.js
│   └── sales.js
├── views/              ← Vistas EJS (V en MVC)
│   ├── layouts/main.ejs
│   ├── auth/login.ejs
│   ├── dashboard/index.ejs
│   ├── products/{index,form}.ejs
│   └── sales/{index,new}.ejs
└── index.js            ← Entry point + configuración Express (M implícito en database.js)
```

## Instalación local

```bash
git clone https://github.com/Ermest1310/evaluacion-hito-4.git
cd evaluacion-hito-4
npm install
cp .env.example .env
npm run seed    # Crea la BD y carga datos de prueba
npm start       # http://localhost:3000
```

## Roles y credenciales de prueba

| Rol | Email | Contraseña | Permisos |
|-----|-------|-----------|---------|
| ADMIN | admin@farmabol.com | Admin123! | CRUD productos, ver ventas, dashboard completo |
| VENDEDOR | vendedor1@farmabol.com | Vende123! | Registrar ventas, consultar stock |

## Requisitos del sistema — Cumplimiento

### ✅ Autenticación
- Login con email + contraseña (bcryptjs hash)
- Sesiones con express-session (8 horas)
- Dos roles: `ADMIN` y `VENDEDOR`
- Guards `requireAuth` y `requireAdmin` en cada ruta

### ✅ Gestión de productos (CRUD)
- **Crear:** formulario con código, nombre, precio, stock, laboratorio
- **Leer:** listado con búsqueda por nombre/código/laboratorio
- **Actualizar:** formulario de edición (solo ADMIN)
- **Eliminar:** con protección si tiene ventas asociadas (solo ADMIN)

### ✅ Registro de ventas
- Selección de producto + cantidad
- Cálculo automático del total (precio × cantidad)
- **Descuento automático de stock** al confirmar venta
- Validación de stock disponible antes de procesar

### ✅ Dashboard en tiempo real
- Ventas del día (conteo + monto)
- Ingresos del mes
- **Alerta de stock bajo (< 5 unidades)** con detalle por producto
- Historial de las últimas 10 ventas

### ✅ Persistencia — 3 tablas
```sql
users    (id, username, email, password, role, created_at)
products (id, code, name, price, stock, laboratory, created_at, updated_at)
sales    (id, product_id, user_id, quantity, unit_price, total, created_at)
```

### ✅ Calidad — ESLint
```bash
npm run lint
# ✖ 0 problems
```

### ✅ Cloud
Desplegado en Render: [URL del despliegue]

## Refactorización — Commits de evidencia

**Commit 1 — Antes:** La lógica de persistencia de la base de datos estaba duplicada en cada función de query.  
**Después:** Función `persistDb()` centralizada llamada desde `queryInsert` y `queryRun`.

**Commit 2 — Antes:** Validaciones de formulario repetidas en `products.js` (nuevo y editar).  
**Después:** Validación extraída a bloque compartido con early return.

## Variables de entorno

```env
SESSION_SECRET=change_this_to_a_random_secret
PORT=3000
NODE_ENV=production
```
