const express = require('express');
const router = express.Router();

const EmpleadosController = require('../controllers/EmpleadosController');
const { verificarToken, verificarRol } = require('../middlewares/authMiddleware');

router.use(verificarToken, verificarRol(['Admin']));

router.get('/', EmpleadosController.listar);
router.get('/nuevo', EmpleadosController.mostrarNuevo);
router.post('/', EmpleadosController.agregar);
router.get('/:id/editar', EmpleadosController.mostrarEditar);
router.put('/:id', EmpleadosController.editar);
router.delete('/:id', EmpleadosController.eliminar);

module.exports = router;