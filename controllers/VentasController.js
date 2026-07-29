const pool = require('../config/database'); 

class VentasController {
    static async nueva(req, res) {
        try {
            const [funciones] = await pool.query(`
                SELECT f.id, p.titulo, f.fecha_hora, f.precio, s.nombre as sala
                FROM funciones f
                JOIN peliculas p ON f.pelicula_id = p.id
                JOIN salas s ON f.sala_id = s.id
                ORDER BY f.fecha_hora ASC
            `);
            res.render('ventas/nuevo', { funciones });
        } catch (error) {
            res.status(500).send(error.message);
        }
    }

    static async registrar(req, res) {
        try {
            const { funcion_id, cantidad_boletas, precio_unitario } = req.body;
            const usuario_id = req.usuario ? req.usuario.id : null; 

            if (!usuario_id) {
                return res.status(401).send("Error: No se pudo identificar al usuario en sesión. Inicia sesión de nuevo.");
            }

            if (!funcion_id || !cantidad_boletas || !precio_unitario) {
                return res.status(400).send("Todos los campos son obligatorios.");
            }

            const total_pago = parseFloat(cantidad_boletas) * parseFloat(precio_unitario);

            await pool.query(
                'INSERT INTO ventas (usuario_id, funcion_id, cantidad_boletas, total_pago) VALUES (?, ?, ?, ?)',
                [usuario_id, funcion_id, parseInt(cantidad_boletas), total_pago]
            );

            res.redirect('/ventas');
        } catch (error) {
            console.error("Error al registrar venta:", error);
            res.status(500).send(error.message);
        }
    }

    static async listar(req, res) {
        try {
            const usuario = req.usuario; 
            const [rows] = await pool.query(`
                SELECT 
                    v.id, 
                    u.nombre AS usuario, 
                    p.titulo AS pelicula, 
                    v.cantidad_boletas, 
                    v.total_pago, 
                    v.fecha_venta 
                FROM ventas v
                LEFT JOIN usuarios u ON v.usuario_id = u.id
                LEFT JOIN funciones f ON v.funcion_id = f.id
                LEFT JOIN peliculas p ON f.pelicula_id = p.id
                ORDER BY v.fecha_venta DESC
            `);
            
            res.render('ventas/index', { ventas: rows, usuario });
        } catch (error) {
            console.error("Error en ventas:", error);
            res.status(500).send(error.message);
        }
    }

    static async eliminar(req, res) {
        const connection = await pool.getConnection();
        try {
            await connection.beginTransaction();

            const { id } = req.params;

            const [venta] = await connection.query('SELECT * FROM ventas WHERE id = ?', [id]);
            if (venta.length === 0) {
                await connection.rollback();
                return res.status(404).send("La venta especificada no existe.");
            }

            const [tickets] = await connection.query(
                'SELECT DISTINCT id_reservacion FROM tickets WHERE id_venta = ?', 
                [id]
            );

            await connection.query('DELETE FROM tickets WHERE id_venta = ?', [id]);

            for (const t of tickets) {
                if (t.id_reservacion) {
                    await connection.query('DELETE FROM reservaciones WHERE id_reservacion = ?', [t.id_reservacion]);
                }
            }

            await connection.query('DELETE FROM ventas WHERE id = ?', [id]);

            await connection.commit();
            res.redirect('/ventas');
        } catch (error) {
            await connection.rollback();
            console.error("Error al eliminar la venta:", error);
            res.status(500).send("Error al eliminar la venta: " + error.message);
        } finally {
            connection.release();
        }
    }
}

module.exports = VentasController;