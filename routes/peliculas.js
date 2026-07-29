const express = require('express');
const router = express.Router();

const PeliculasController = require('../controllers/PeliculasController'); 

const { verificarToken, verificarRol } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploads');

router.get('/', PeliculasController.listar);

router.get('/nuevo', verificarToken, verificarRol(['Admin', 'Empleado']), (req, res) => res.render('peliculas/nuevo', { error: null }));

router.post('/', verificarToken, verificarRol(['Admin', 'Empleado']), (req, res, next) => {
    upload.single('imagen')(req, res, (err) => {
        if (err) {
            return res.render('peliculas/nuevo', { 
                error: 'El formato de la imagen no es compatible. Por favor sube un archivo JPG, PNG o WEBP.' 
            });
        }
        PeliculasController.agregar(req, res, next);
    });
});

router.get('/:id/editar', verificarToken, verificarRol(['Admin', 'Empleado']), PeliculasController.mostrarEditar);

router.put('/:id', verificarToken, verificarRol(['Admin', 'Empleado']), (req, res, next) => {
    upload.single('imagen')(req, res, async (err) => {
        if (err) {
            try {
                const [rows] = await pool.query('SELECT * FROM peliculas WHERE id = ?', [req.params.id]);
                return res.render('peliculas/editar', { 
                    pelicula: rows[0] || { id: req.params.id, ...req.body },
                    error: 'El formato de la imagen no es compatible. Por favor sube un archivo JPG, PNG o WEBP.' 
                });
            } catch (e) {
                return res.render('peliculas/editar', { 
                    pelicula: { id: req.params.id, ...req.body }, 
                    error: 'El formato de la imagen no es compatible.' 
                });
            }
        }
        PeliculasController.editar(req, res, next);
    });
});

router.delete('/:id', verificarToken, verificarRol(['Admin']), PeliculasController.eliminar);

module.exports = router;