const pool = require('../config/database');

class UsuariosController {
    static async listar(req, res) {
        try {
            const [clientes] = await pool.query(
                "SELECT id, nombre, email, creado_en FROM usuarios WHERE rol = 'Cliente' ORDER BY id DESC"
            );
            res.render('usuarios/index', { clientes, usuario: req.usuario });
        } catch (error) {
            console.error("Error al listar clientes:", error);
            res.status(500).send("Error interno del servidor");
        }
    }

    static async actualizar(req, res) {
        try {
            const { id } = req.params;
            const { nombre, email } = req.body;

            await pool.query(
                "UPDATE usuarios SET nombre = ?, email = ? WHERE id = ? AND rol = 'Cliente'",
                [nombre, email, id]
            );

            res.redirect('/usuarios');
        } catch (error) {
            console.error("Error al actualizar cliente:", error);
            res.status(500).send("Error al actualizar cliente");
        }
    }

    static async eliminar(req, res) {
        try {
            const { id } = req.params;

            await pool.query(
                "DELETE FROM usuarios WHERE id = ? AND rol = 'Cliente'",
                [id]
            );

            res.redirect('/usuarios');
        } catch (error) {
            console.error("Error al eliminar cliente:", error);
            res.status(500).send("Error al eliminar cliente");
        }
    }
}

module.exports = UsuariosController;