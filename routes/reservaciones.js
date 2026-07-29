const express = require('express');
const router = express.Router();
const ReservacionesController = require('../controllers/ReservacionesController'); 
const { verificarToken, verificarRol } = require('../middlewares/authMiddleware');

router.get('/', verificarToken, verificarRol(['Admin', 'Empleado', 'Cliente']), ReservacionesController.listar);
router.get('/nuevo', verificarToken, verificarRol(['Admin', 'Empleado', 'Cliente']), ReservacionesController.mostrarCrear);
router.post('/', verificarToken, verificarRol(['Admin', 'Empleado', 'Cliente']), ReservacionesController.agregar);
router.get('/:id/editar', verificarToken, verificarRol(['Admin', 'Empleado']), ReservacionesController.mostrarEditar);
router.put('/:id', verificarToken, verificarRol(['Admin', 'Empleado']), ReservacionesController.editar);
router.post('/cobrar/:id', verificarToken, verificarRol(['Admin', 'Empleado']), ReservacionesController.cobrar);
router.delete('/:id', verificarToken, verificarRol(['Admin', 'Empleado', 'Cliente']), ReservacionesController.eliminar);

module.exports = router;