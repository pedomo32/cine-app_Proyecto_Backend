const express = require('express');
const router = express.Router();
const UsuariosController = require('../controllers/usuariosController');
const { verificarToken, verificarRol } = require('../middlewares/authMiddleware');

router.get('/', verificarToken, verificarRol(['Admin', 'Empleado']), UsuariosController.listar);
router.post('/editar/:id', verificarToken, verificarRol(['Admin']), UsuariosController.actualizar);
router.post('/eliminar/:id', verificarToken, verificarRol(['Admin']), UsuariosController.eliminar);

module.exports = router;