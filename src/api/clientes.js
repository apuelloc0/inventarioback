const express = require('express');
const router = express.Router();
const { Cliente, Contrato, Producto } = require('../models/tablas');
const { Op } = require('sequelize');

// GET /api/clientes - Listar todos (con búsqueda opcional ?q=nombre)
router.get('/', async (req, res) => {
  try {
    const { q } = req.query;
    const where = {};
    
    if (q) {
      where[Op.or] = [
        { nombre: { [Op.iLike]: `%${q}%` } },
        { cedula: { [Op.iLike]: `%${q}%` } }
      ];
    }

    const clientes = await Cliente.findAll({ 
      where,
      include: [{
        model: Contrato,
        attributes: ['saldo_restante', 'estatus'] // Traemos solo lo necesario para sumar
      }]
    });
    res.json(clientes);
  } catch (error) {
    console.error('Error al obtener clientes:', error);
    res.status(500).json({ message: 'Error del servidor' });
  }
});

// GET /api/clientes/:id - Obtener uno con sus contratos
router.get('/:id', async (req, res) => {
  try {
    const cliente = await Cliente.findByPk(req.params.id, {
      include: [{ 
        model: Contrato,
        include: [{ model: Producto }] // Traer también el producto de cada contrato
      }],
      order: [[Contrato, 'createdAt', 'DESC']] // Ordenar contratos del más reciente al más antiguo
    });
    
    if (!cliente) return res.status(404).json({ message: 'Cliente no encontrado' });
    res.json(cliente);
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor' });
  }
});

// POST /api/clientes - Crear nuevo
router.post('/', async (req, res) => {
  try {
    const nuevoCliente = await Cliente.create(req.body);
    res.status(201).json(nuevoCliente);
  } catch (error) {
    // Manejo de error si la cédula ya existe (definido como unique en el modelo)
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ message: 'La cédula ya está registrada' });
    }
    res.status(400).json({ message: 'Error al crear cliente', error: error.message });
  }
});

// PUT /api/clientes/:id - Actualizar datos
router.put('/:id', async (req, res) => {
  try {
    const cliente = await Cliente.findByPk(req.params.id);
    if (!cliente) return res.status(404).json({ message: 'Cliente no encontrado' });

    await cliente.update(req.body);
    res.json(cliente);
  } catch (error) {
    res.status(400).json({ message: 'Error al actualizar' });
  }
});

module.exports = router;