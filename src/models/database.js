const { Sequelize } = require('sequelize');
const dotenv = require('dotenv');

dotenv.config();

// Conexión a Base de Datos usando Sequelize
const sequelize = new Sequelize(
  process.env.DB_NAME || 'sistema_inventario_db',
  process.env.DB_USER || 'postgres',
  process.env.DB_PASSWORD || '12345', // Tu contraseña actual como respaldo
  {
    host: process.env.DB_HOST || '127.0.0.1',
    port: process.env.DB_PORT || 5432,
    dialect: process.env.DB_DIALECT || 'postgres',
    logging: false, // Pon true si quieres ver las consultas SQL en consola
  }
);

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Base de Datos Conectada exitosamente');
    // Sincroniza las tablas (crea las que no existan)
    await sequelize.sync({ alter: true }); 
  } catch (error) {
    console.error('❌ Error conectando a la Base de Datos:', error);
  }
};

module.exports = { sequelize, connectDB };