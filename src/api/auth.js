const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Usuario } = require('../models/tablas');

// Clave secreta para firmar los tokens (en producción usa variables de entorno)
const JWT_SECRET = process.env.JWT_SECRET || 'secreto_super_seguro_escolar';

// --- INICIO DE SESIÓN (LOGIN) ---
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Buscar usuario por email
    const usuario = await Usuario.findOne({ where: { email } });
    if (!usuario) {
      return res.status(401).json({ message: 'Credenciales inválidas.' });
    }

    // Verificar si el usuario está activo
    if (usuario.activo === false) {
      return res.status(403).json({ message: 'Usuario desactivado. Contacte al administrador.' });
    }

    // 2. Verificar contraseña
    const esCorrecto = await bcrypt.compare(password, usuario.password);
    if (!esCorrecto) {
      return res.status(401).json({ message: 'Credenciales inválidas.' });
    }

    // 3. Generar Token JWT
    const token = jwt.sign(
      { id: usuario.id, rol: usuario.rol },
      JWT_SECRET,
      { expiresIn: '1d' }
    );

    // 4. Responder con datos del usuario y token
    res.json({
      message: 'Login exitoso',
      token,
      user: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol
      }
    });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ message: 'Error en el servidor.' });
  }
});

// --- REGISTRO DE USUARIO ---
router.post('/registro', async (req, res) => {
  try {
    const { nombre, email, password, telefono, cedula, username } = req.body;

    // 1. Verificar si ya existe
    const existe = await Usuario.findOne({ where: { email } });
    if (existe) {
      return res.status(400).json({ message: 'El correo electrónico ya está registrado.' });
    }

    // 2. Encriptar contraseña
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // LÓGICA DE SEGURIDAD:
    // Si es el primer usuario en la base de datos, será 'admin'.
    // Los siguientes serán 'cobrador' por defecto.
    const usuariosCount = await Usuario.count();
    const rolAsignado = usuariosCount === 0 ? 'admin' : 'cobrador';

    // 3. Crear usuario
    const nuevoUsuario = await Usuario.create({
      nombre,
      email,
      password: hashedPassword,
      rol: rolAsignado,
      telefono,
      cedula,
      username: username || email.split('@')[0] // Si no envían username, usamos la parte del correo
    });

    res.status(201).json({
      // 4. Responder solo con un mensaje de éxito.
      message: 'Usuario registrado exitosamente. Ahora puede iniciar sesión.'
    });
  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({ message: 'Error al registrar usuario.' });
  }
});

module.exports = router;