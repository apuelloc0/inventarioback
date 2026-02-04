const express = require('express');
const router = express.Router();
const { Abono, Contrato, Cliente } = require('../models/tablas');
const { sequelize } = require('../models/database');

// GET /api/abonos - Listar todos los abonos con sus contratos y clientes
router.get('/', async (req, res) => {
  try {
    const abonos = await Abono.findAll({
      include: [{
        model: Contrato,
        include: [{ model: Cliente, attributes: ['nombre'] }]
      }],
      order: [['fecha_pago', 'DESC']],
      limit: 50 // Para mantener la consistencia con la lógica anterior
    });
    res.json(abonos);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener los abonos' });
  }
});

// POST /api/abonos - Registrar nuevo abono
router.post('/', async (req, res) => {
  const t = await sequelize.transaction(); // Usamos transacción para asegurar consistencia
  try {
    const { contratoId, monto_pagado, notas, registradoPor } = req.body;

    const contrato = await Contrato.findByPk(contratoId, { transaction: t });
    if (!contrato) {
      await t.rollback();
      return res.status(404).json({ message: 'Contrato no encontrado' });
    }

    // Validar que no pague más de lo que debe
    if (Number(monto_pagado) > Number(contrato.saldo_restante)) {
      await t.rollback();
      return res.status(400).json({ message: 'El monto excede el saldo restante' });
    }

    // 1. Crear el registro del abono
    const nuevoAbono = await Abono.create({
      contratoId,
      monto_pagado,
      fecha_pago: new Date(),
      notas,
      registradoPor
    }, { transaction: t });

    // 2. Actualizar el saldo del contrato
    const nuevoSaldo = Number(contrato.saldo_restante) - Number(monto_pagado);
    let nuevoEstatus = contrato.estatus;
    if (nuevoSaldo <= 0) nuevoEstatus = 'pagado';

    await contrato.update({
      saldo_restante: nuevoSaldo,
      estatus: nuevoEstatus
    }, { transaction: t });

    await t.commit();
    res.status(201).json(nuevoAbono);
  } catch (error) {
    await t.rollback();
    console.error(error);
    res.status(500).json({ message: 'Error al registrar abono' });
  }
});

module.exports = router;