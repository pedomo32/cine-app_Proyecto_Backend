const pool = require('../config/database');

class PeliculasController {

    static async listar(req, res) {
        try {
            const [peliculas] = await pool.query('SELECT * FROM peliculas');
            res.render('peliculas/index', { peliculas });
        } catch (error) {
            res.status(500).send(error.message);
        }
    }

    static async agregar(req, res) {
    try {
        const { titulo, genero, duracion } = req.body;

        if (!titulo || !genero || !duracion) {
            return res.render('peliculas/nuevo', { error: "Todos los campos son obligatorios" });
        }

        let rutaImagen = null;
        if (req.file) {
            rutaImagen = `/public/images/uploads/${req.file.filename}`;
        }

        await pool.query(
            'INSERT INTO peliculas (titulo, genero, duracion, imagen) VALUES (?, ?, ?, ?)',
            [titulo, genero, parseInt(duracion), rutaImagen]
        );

        res.redirect('/peliculas');
    } catch (error) {
        res.status(500).send(error.message);
    }
}

    static async mostrarEditar(req, res) {
        try {
            const [rows] = await pool.query('SELECT * FROM peliculas WHERE id = ?', [req.params.id]);
            if (rows.length === 0) return res.status(404).send("Película no encontrada");

            res.render('peliculas/editar', { pelicula: rows[0], error: null });
        } catch (error) {
            res.status(500).send(error.message);
        }
    }

    static async editar(req, res) {
        try {
            const { id } = req.params;
            const { titulo, genero, duracion } = req.body;

            if (!titulo || !genero || !duracion) {
                const [rows] = await pool.query('SELECT * FROM peliculas WHERE id = ?', [id]);
                const peliculaActual = rows[0] || { id, titulo, genero, duracion };
                
                return res.render('peliculas/editar', { 
                    pelicula: { ...peliculaActual, titulo, genero, duracion }, 
                    error: "Todos los campos son obligatorios para actualizar la película." 
                });
            }

            if (req.file) {
                const nuevaImagen = `/public/images/uploads/${req.file.filename}`;
                await pool.query(
                    'UPDATE peliculas SET titulo = ?, genero = ?, duracion = ?, imagen = ? WHERE id = ?',
                    [titulo, genero, parseInt(duracion), nuevaImagen, id]
                );
            } else {
                await pool.query(
                    'UPDATE peliculas SET titulo = ?, genero = ?, duracion = ? WHERE id = ?',
                    [titulo, genero, parseInt(duracion), id]
                );
            }

            res.redirect('/peliculas');
        } catch (error) {
            res.status(500).send(error.message);
        }
    }

    static async eliminar(req, res) {
        try {
            await pool.query('DELETE FROM peliculas WHERE id = ?', [req.params.id]);
            res.redirect('/peliculas');
        } catch (error) {
            res.status(500).send(error.message);
        }
    }
}

module.exports = PeliculasController;