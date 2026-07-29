const express = require('express');
const router = express.Router();

const SalasController = require('../controllers/SalasController'); 
const { verificarToken, verificarRol } = require('../middlewares/authMiddleware');

router.get('/', SalasController.listar);
router.get('/nuevo', verificarToken, verificarRol(['Admin', 'Empleado']), (req, res) => res.render('salas/nuevo', { error: null }));
router.post('/', verificarToken, verificarRol(['Admin', 'Empleado']), SalasController.agregar || SalasController.crear);
router.get('/:id/editar', verificarToken, verificarRol(['Admin', 'Empleado']), SalasController.mostrarEditar || SalasController.editarVista);
router.put('/:id', verificarToken, verificarRol(['Admin', 'Empleado']), SalasController.editar || SalasController.actualizar);
router.delete('/:id', verificarToken, verificarRol(['Admin']), SalasController.eliminar);

module.exports = router;