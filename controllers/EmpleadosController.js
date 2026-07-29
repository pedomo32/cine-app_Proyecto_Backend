const pool = require('../config/database');
const bcrypt = require('bcrypt');

class EmpleadosController {
    static async listar(req, res) {
        try {
            const [empleados] = await pool.query('SELECT id, nombre, email, rol FROM usuarios WHERE rol = "Empleado"');
            res.render('empleados/index', { empleados });
        } catch (error) {
            res.status(500).send(error.message);
        }
    }

    static async mostrarNuevo(req, res) {
        res.render('empleados/nuevo', { error: null });
    }

    static async agregar(req, res) {
        try {
            const { nombre, email, password } = req.body;

            if (!nombre || !email || !password) {
                return res.render('empleados/nuevo', { error: "Todos los campos son obligatorios." });
            }

            const [existe] = await pool.query('SELECT * FROM usuarios WHERE email = ?', [email]);
            if (existe.length > 0) {
                return res.render('empleados/nuevo', { error: "El correo electrónico ya está registrado." });
            }

            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);

            await pool.query(
                'INSERT INTO usuarios (nombre, email, password, rol) VALUES (?, ?, ?, "Empleado")',
                [nombre, email, hashedPassword]
            );

            res.redirect('/empleados');
        } catch (error) {
            res.status(500).send(error.message);
        }
    }

    static async mostrarEditar(req, res) {
        try {
            const [rows] = await pool.query('SELECT id, nombre, email, rol FROM usuarios WHERE id = ?', [req.params.id]);
            if (rows.length === 0) return res.status(404).send("Empleado no encontrado");

            res.render('empleados/editar', { empleado: rows[0], error: null });
        } catch (error) {
            res.status(500).send(error.message);
        }
    }

    static async editar(req, res) {
        try {
            const { id } = req.params;
            const { nombre, email, password } = req.body;

            if (!nombre || !email) {
                const [rows] = await pool.query('SELECT id, nombre, email FROM usuarios WHERE id = ?', [id]);
                return res.render('empleados/editar', { 
                    empleado: rows[0], 
                    error: "Nombre y correo son obligatorios." 
                });
            }

            if (password) {
                const salt = await bcrypt.genSalt(10);
                const hashedPassword = await bcrypt.hash(password, salt);
                await pool.query(
                    'UPDATE usuarios SET nombre = ?, email = ?, password = ? WHERE id = ?',
                    [nombre, email, hashedPassword, id]
                );
            } else {
                await pool.query(
                    'UPDATE usuarios SET nombre = ?, email = ? WHERE id = ?',
                    [nombre, email, id]
                );
            }

            res.redirect('/empleados');
        } catch (error) {
            res.status(500).send(error.message);
        }
    }

    static async eliminar(req, res) {
        try {
            await pool.query('DELETE FROM usuarios WHERE id = ?', [req.params.id]);
            res.redirect('/empleados');
        } catch (error) {
            res.status(500).send(error.message);
        }
    }
}

module.exports = EmpleadosController;