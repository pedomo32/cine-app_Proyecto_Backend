const express = require('express');
const router = express.Router();

const FuncionesController = require('../controllers/FuncionesController'); 
const { verificarToken, verificarRol } = require('../middlewares/authMiddleware');

// Agregado verificarToken para que req.usuario se cargue y el navbar muestre la sesión
router.get('/', verificarToken, FuncionesController.listar);

router.get('/nuevo', verificarToken, verificarRol(['Admin', 'Empleado']), (req, res) => res.render('funciones/nuevo', { error: null }));
router.post('/', verificarToken, verificarRol(['Admin', 'Empleado']), FuncionesController.agregar);
router.get('/:id/editar', verificarToken, verificarRol(['Admin', 'Empleado']), FuncionesController.mostrarEditar);
router.put('/:id', verificarToken, verificarRol(['Admin', 'Empleado']), FuncionesController.editar);
router.delete('/:id', verificarToken, verificarRol(['Admin']), FuncionesController.eliminar);

module.exports = router;