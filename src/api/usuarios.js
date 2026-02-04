const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { Usuario } = require('../models/tablas');

// GET /api/usuarios - Listar todos (Solo Admin debería ver esto)
router.get('/', async (req, res) => {
  try {
    const usuarios = await Usuario.findAll({
      attributes: { exclude: ['password'] }, // Por seguridad, no enviamos el hash
      order: [['createdAt', 'DESC']]
    });
    res.json(usuarios);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener usuarios' });
  }
});

// PUT /api/usuarios/:id/estado - Activar o Desactivar
router.put('/:id/estado', async (req, res) => {
  try {
    const { activo } = req.body;
    const usuario = await Usuario.findByPk(req.params.id);
    
    if (!usuario) return res.status(404).json({ message: 'Usuario no encontrado' });
    
    await usuario.update({ activo });
    res.json(usuario);
  } catch (error) {
    res.status(500).json({ message: 'Error al cambiar estado' });
  }
});

// PUT /api/usuarios/:id/password - Resetear contraseña
router.put('/:id/password', async (req, res) => {
  try {
    const { password } = req.body;
    const usuario = await Usuario.findByPk(req.params.id);
    
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    await usuario.update({ password: hashedPassword });
    res.json({ message: 'Contraseña actualizada correctamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar contraseña' });
  }
});

// PUT /api/usuarios/:id - Actualizar datos generales
router.put('/:id', async (req, res) => {
  try {
    const { nombre, email, rol } = req.body;
    const usuario = await Usuario.findByPk(req.params.id);
    
    if (!usuario) return res.status(404).json({ message: 'Usuario no encontrado' });
    
    await usuario.update({ nombre, email, rol });
    res.json(usuario);
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar usuario' });
  }
});

module.exports = router;