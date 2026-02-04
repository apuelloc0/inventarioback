const express = require('express');
const router = express.Router();
const { Producto } = require('../models/tablas');

// GET /api/productos - Listar inventario
router.get('/', async (req, res) => {
  try {
    // Filtros opcionales por estado (disponible/vendido)
    const { estado } = req.query;
    const where = estado ? { estado } : {};

    const productos = await Producto.findAll({ where });
    res.json(productos);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener productos' });
  }
});

// POST /api/productos - Agregar al inventario
router.post('/', async (req, res) => {
  try {
    const nuevoProducto = await Producto.create(req.body);
    res.status(201).json(nuevoProducto);
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ message: 'El SKU ya existe' });
    }
    res.status(400).json({ message: 'Error al crear producto' });
  }
});

// PUT /api/productos/:id - Editar producto
router.put('/:id', async (req, res) => {
  try {
    const producto = await Producto.findByPk(req.params.id);
    if (!producto) return res.status(404).json({ message: 'Producto no encontrado' });

    await producto.update(req.body);
    res.json(producto);
  } catch (error) {
    res.status(400).json({ message: 'Error al actualizar producto' });
  }
});

module.exports = router;