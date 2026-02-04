const { DataTypes } = require('sequelize');
const { sequelize } = require('./database');

// --- 1. USUARIOS (Auth y Roles) ---
const Usuario = sequelize.define('Usuario', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  nombre: { type: DataTypes.STRING, allowNull: false },
  username: { type: DataTypes.STRING, unique: true },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  password: { type: DataTypes.STRING, allowNull: false },
  rol: { 
    type: DataTypes.ENUM('admin', 'cobrador'), 
    defaultValue: 'cobrador' 
  },
  activo: { type: DataTypes.BOOLEAN, defaultValue: true },
  telefono: { type: DataTypes.STRING },
  cedula: { type: DataTypes.STRING }
});

// --- 2. CLIENTES (Tarjetería Digital) ---
const Cliente = sequelize.define('Cliente', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  cedula: { type: DataTypes.STRING, allowNull: false, unique: true },
  nombre: { type: DataTypes.STRING, allowNull: false },
  telefono: { type: DataTypes.STRING },
  direccion: { type: DataTypes.TEXT },
  // El estado (moroso, al día) se puede calcular, pero a veces es útil tener un flag
  estado: { type: DataTypes.ENUM('al_dia', 'moroso', 'sin_deuda'), defaultValue: 'sin_deuda' }
});

// --- 3. PRODUCTOS (Inventario) ---
const Producto = sequelize.define('Producto', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  nombre: { type: DataTypes.STRING, allowNull: false },
  sku: { type: DataTypes.STRING, unique: true },
  tipo: { type: DataTypes.ENUM('linea_blanca', 'linea_marron'), allowNull: false },
  estado: { type: DataTypes.ENUM('disponible', 'vendido'), defaultValue: 'disponible' },
  precio_referencia: { type: DataTypes.DECIMAL(10, 2) },
  descripcion: { type: DataTypes.TEXT }
});

// --- 4. CONTRATOS (Créditos) ---
const Contrato = sequelize.define('Contrato', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  monto_total: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  cuotas: { type: DataTypes.INTEGER, allowNull: false },
  frecuencia_pago: { type: DataTypes.ENUM('semanal', 'quincenal'), allowNull: false },
  fecha_inicio: { type: DataTypes.DATEONLY, allowNull: false },
  saldo_restante: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  estatus: { type: DataTypes.ENUM('activo', 'pagado', 'vencido'), defaultValue: 'activo' },
  notas: { type: DataTypes.TEXT }
});

// --- 5. ABONOS (Cobranzas) ---
const Abono = sequelize.define('Abono', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  monto_pagado: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  fecha_pago: { type: DataTypes.DATEONLY, defaultValue: DataTypes.NOW },
  notas: { type: DataTypes.TEXT }
});

// --- RELACIONES (Foreign Keys) ---

// Un Contrato pertenece a un Cliente
Cliente.hasMany(Contrato, { foreignKey: 'clienteId' });
Contrato.belongsTo(Cliente, { foreignKey: 'clienteId' });

// Un Contrato pertenece a un Producto (Uno a Uno: un producto se vende en un contrato)
Producto.hasOne(Contrato, { foreignKey: 'productoId' });
Contrato.belongsTo(Producto, { foreignKey: 'productoId' });

// Un Contrato tiene muchos Abonos
Contrato.hasMany(Abono, { foreignKey: 'contratoId' });
Abono.belongsTo(Contrato, { foreignKey: 'contratoId' });

// Un Abono es registrado por un Usuario (Cobrador)
Usuario.hasMany(Abono, { foreignKey: 'registradoPor' });
Abono.belongsTo(Usuario, { foreignKey: 'registradoPor' });

// Un Contrato es creado por un Usuario (Admin)
Usuario.hasMany(Contrato, { foreignKey: 'creadoPor' });
Contrato.belongsTo(Usuario, { foreignKey: 'creadoPor' });

module.exports = { 
  Usuario, 
  Cliente, 
  Producto, 
  Contrato, 
  Abono,
  sequelize
};