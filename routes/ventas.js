const express = require('express');
const router = express.Router();
const VentasController = require('../controllers/VentasController');
const { verificarToken, verificarRol } = require('../middlewares/authMiddleware'); 

router.get('/nueva', verificarToken, verificarRol(['Admin', 'Empleado']), VentasController.nueva);
router.post('/', verificarToken, verificarRol(['Admin', 'Empleado']), VentasController.registrar);
router.get('/', verificarToken, verificarRol(['Admin', 'Empleado']), VentasController.listar);
router.delete('/:id', verificarToken, verificarRol(['Admin']), VentasController.eliminar);

module.exports = router;