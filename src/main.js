const express = require('express');
const cors = require('cors');
const path = require('path');
const fileUpload = require('express-fileupload');
const { connectDB } = require('./models/database');

const app = express();
const PORT = process.env.PORT || 3000;

// 1. Conectar a Base de Datos
connectDB();

// 2. Middlewares Globales
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(fileUpload());

// Carpeta pública para comprobantes
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// 3. Rutas de la API
app.use('/api/auth', require('./api/auth'));
app.use('/api/clientes', require('./api/clientes'));
app.use('/api/productos', require('./api/productos'));
app.use('/api/contratos', require('./api/contratos'));
app.use('/api/abonos', require('./api/abonos'));
app.use('/api/usuarios', require('./api/usuarios'));

// 4. Iniciar Servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});