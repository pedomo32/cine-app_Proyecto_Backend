const pool = require('../config/database');

class FuncionesController {
    static async listar(req, res) {
        try {
            const query = `
                SELECT 
                    f.id, 
                    p.titulo AS pelicula, 
                    s.nombre AS sala, 
                    f.fecha_hora, 
                    f.precio 
                FROM funciones f
                JOIN peliculas p ON f.pelicula_id = p.id
                JOIN salas s ON f.sala_id = s.id
                ORDER BY f.fecha_hora ASC
            `;
            const [funciones] = await pool.query(query);

            res.render('funciones/index', { funciones, usuario: req.usuario });
        } catch (error) {
            console.error("Error al listar funciones:", error);
            res.status(500).send(error.message);
        }
    }

    static async agregar(req, res) {
        try {
            const { pelicula_id, sala_id, horario, precio } = req.body;

            if (!pelicula_id || !sala_id || !horario) {
                return res.render('funciones/nuevo', { error: "Todos los campos son obligatorios" });
            }

            const precioFinal = precio ? parseFloat(precio) : 0.00;

            await pool.query(
                'INSERT INTO funciones (pelicula_id, sala_id, fecha_hora, precio) VALUES (?, ?, ?, ?)',
                [parseInt(pelicula_id, 10), parseInt(sala_id, 10), horario, precioFinal]
            );

            res.redirect('/funciones');
        } catch (error) {
            console.error("Error al agregar función:", error);
            res.status(500).send(error.message);
        }
    }

    static async mostrarEditar(req, res) {
        try {
            const [rows] = await pool.query('SELECT * FROM funciones WHERE id = ?', [req.params.id]);
            if (rows.length === 0) return res.status(404).send("Función no encontrada");

            const f = rows[0];
            if (f.fecha_hora) {
                const date = new Date(f.fecha_hora);
                date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
                f.fecha_formateada = date.toISOString().slice(0, 16);
            }

            res.render('funciones/editar', { funcion: f, error: null });
        } catch (error) {
            res.status(500).send(error.message);
        }
    }

    static async editar(req, res) {
        try {
            const { pelicula_id, sala_id, horario, fecha_hora, precio } = req.body;
            const fechaAInsertar = fecha_hora || horario;
            const precioFinal = precio ? parseFloat(precio) : 0.00;

            if (!pelicula_id || !sala_id || !fechaAInsertar) {
                return res.render('funciones/editar', {
                    funcion: { id: req.params.id, pelicula_id, sala_id, fecha_hora: fechaAInsertar, precio: precioFinal },
                    error: "Todos los campos obligatorios deben estar completos."
                });
            }

            await pool.query(
                'UPDATE funciones SET pelicula_id = ?, sala_id = ?, fecha_hora = ?, precio = ? WHERE id = ?',
                [parseInt(pelicula_id, 10), parseInt(sala_id, 10), fechaAInsertar, precioFinal, req.params.id]
            );
            res.redirect('/funciones');
        } catch (error) {
            console.error("Error al editar función:", error);
            res.status(500).send(error.message);
        }
    }

    static async eliminar(req, res) {
        try {
            await pool.query('DELETE FROM funciones WHERE id = ?', [req.params.id]);
            res.redirect('/funciones');
        } catch (error) {
            res.status(500).send(error.message);
        }
    }
}

module.exports = FuncionesController;