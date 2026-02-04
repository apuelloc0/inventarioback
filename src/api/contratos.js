const express = require('express');
const router = express.Router();
const { Contrato, Cliente, Producto, Abono } = require('../models/tablas');
const { sequelize } = require('../models/database');

// GET /api/contratos - Listar contratos con datos de cliente y producto
router.get('/', async (req, res) => {
  try {
    const contratos = await Contrato.findAll({
      include: [
        { model: Cliente },
        { model: Producto }
      ]
    });
    res.json(contratos);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener contratos' });
  }
});

// GET /api/contratos/:id - Detalle completo con abonos
router.get('/:id', async (req, res) => {
  try {
    const contrato = await Contrato.findByPk(req.params.id, {
      include: [
        { model: Cliente },
        { model: Producto },
        { model: Abono } // Incluir historial de pagos
      ]
    });
    if (!contrato) return res.status(404).json({ message: 'Contrato no encontrado' });
    res.json(contrato);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener contrato' });
  }
});

// POST /api/contratos - Crear contrato (Transacción: Crea contrato + Actualiza Producto)
router.post('/', async (req, res) => {
  const t = await sequelize.transaction(); // Iniciar transacción
  try {
    const { clienteId, productoId, monto_total, cuotas, frecuencia_pago, fecha_inicio } = req.body;

    // 1. Verificar que el producto esté disponible
    const producto = await Producto.findByPk(productoId);
    if (!producto || producto.estado !== 'disponible') {
      await t.rollback();
      return res.status(400).json({ message: 'El producto no está disponible' });
    }

    // 2. Crear el contrato
    const nuevoContrato = await Contrato.create({
      clienteId,
      productoId,
      monto_total,
      saldo_restante: monto_total, // Al inicio, el saldo es el total
      cuotas,
      frecuencia_pago,
      fecha_inicio,
      estatus: 'activo'
    }, { transaction: t });

    // 3. Marcar producto como vendido
    await producto.update({ estado: 'vendido' }, { transaction: t });

    await t.commit(); // Confirmar cambios
    res.status(201).json(nuevoContrato);
  } catch (error) {
    await t.rollback(); // Revertir si algo falla
    console.error(error);
    res.status(400).json({ message: 'Error al crear contrato', error: error.message });
  }
});

module.exports = router;